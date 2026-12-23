import { signal, action, computed } from '@preact/signals'

import type { Line, User, Listener } from './common.ts'
import { config } from '../config.ts'
import { openTarto } from '../popup.ts'
import { SESSION, storageSignal } from '../storage.ts'
import { isWorker } from '../jobs.ts'

import { listen as websocket } from './websocket.ts'
import { listen as plugin } from './plugin.ts'

const stripSuffix = (source: string, suffix: string): string | null =>
	source.endsWith(suffix) ? source.slice(0, -suffix.length) : null

const getSystemMessage = (line: Line): string | null =>
	line[0] === '00' && line[2] === '0039' && line[3] === ''
		? (line[4] ?? null)
		: null

const itemQuery = (line: Line): string | null => {
	const systemMessage = getSystemMessage(line)
	if (systemMessage == null) return null

	const first = stripSuffix(systemMessage, ' 보유 상황을 확인합니다.')
	const second = stripSuffix(
		systemMessage,
		'의 이름을 클립보드에 복사했습니다.',
	)

	let message = first != null && first !== '' ? first : second

	return message?.match(/^\uE0BB([^\uE000-\uE3FF\n]+)\uE03C?$/)?.[1] ?? null
}

type Exist = { place: string; tab?: string; count: number }

const toNumber = (x: string) => Number(x.replace(/[^0-9]+/g, ''))

const existsRegexes: readonly (readonly [
	RegExp,
	(groups: { [key: string]: string }) => Exist | null,
])[] = [
	[
		/^(?<place>초코보 가방|[^\s]{1,20}의 소지품|소지품)(?: (?<tab>[0-9]+)번 탭)?에 (?<count>[,0-9]+)개 있습니다\.$/,
		groups => ({
			place: groups['place']!.replace(/의 소지품$/, ''),
			tab: `${groups['tab'] ?? '1'}탭`,
			count: toNumber(groups['count']!),
		}),
	],
	[
		/^(?<place>[^\s]{1,20})의 .{1,20} 부위에 장비하고 있습니다\.$/,
		groups => ({ place: groups['place']!, tab: '장비 중', count: 1 }),
	],
	[
		/^.{1,20}에 장비하고 있습니다\.$/,
		() => ({ place: '장비함', tab: '장비 중', count: 1 }),
	],
	[
		/^장비함 (?:.{1,20}) 부위에 (?<count>[,0-9]+)개 있습니다\.$/,
		groups => ({ place: '장비함', count: toNumber(groups['count']!) }),
	],
	[
		/^추억의 보관함 (?:.{1,20}) 칸에 (?<count>[,0-9]+)개 있습니다\.$/,
		groups => ({
			place: '추억의 보관함',
			count: toNumber(groups['count']!),
		}),
	],
	[
		/^환상의 옷장에 (?<count>[,0-9]+)개 있습니다\.$/,
		groups => ({
			place: '환상의 옷장',
			count: toNumber(groups['count']!),
		}),
	],
	[
		/^(?<count>[,0-9]+)개 가지고 있습니다\.$/,
		groups => ({
			place: '소지품',
			count: toNumber(groups['count']!),
		}),
	],
	[
		/^(?<place>[^\s]{1,20})[이가] (?<count>[,0-9]+)개 소지하고 있습니다\.$/,
		groups => ({
			place: groups['place']!,
			count: toNumber(groups['count']!),
		}),
	],
]

const existsQuery = (line: Line): Exist | null => {
	const systemMessage = getSystemMessage(line)
	if (systemMessage == null) return null

	for (const [regex, converter] of existsRegexes) {
		const match = regex.exec(systemMessage)
		if (match == null) continue

		const result = converter(match.groups ?? {})
		if (result != null) return result
	}

	return null
}

const eq = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

const jobNumber = (line: Line, user: User | null): number | null => {
	if (
		user != null &&
		line[0] === '03' &&
		eq(line[2], user.id) &&
		line[3] === user.name &&
		line[4] != null
	) {
		return parseInt(line[4], 16) | 0
	}
	return null
}

const me = (line: Line, user: User | null): string | null => {
	const rawLine = line.join(' | ')
	return user != null && rawLine.includes(user.name) ? rawLine : null
}

const fishEndCodes = new Set([
	0x454, 0x455, 0x457, 0x458, 0x459, 0x45c, 0x45d, 0x45e, 0x45f, 0x460, 0x465,
	0x466, 0x467, 0x469, 0xdb7, 0xdb8, 0xdbb, 0xdc5, 0xdc7, 0xdd5, 0xdd5, 0xde7,
	0x1583, 0x1583, 0x158e, 0x15d0,
])

const fishCode = (code: number) => {
	if (code === 0x456 || code === 0x461) return 'start'

	if (fishEndCodes.has(code)) return 'end'
	return null
}

const fish = (line: Line, user: User | null): 'start' | 'end' | null => {
	if (user == null) return null
	if (line[0] === '41' && line[2] === '150001' && line[3] != null) {
		const code = parseInt(line[3], 16) | 0
		return code > 0 ? fishCode(code) : null
	}
	return null
}

export const job = signal<number>(0)
export const fishing = signal<'start' | 'end'>('end')
const user = signal<User | null>(null)
export const inCombat = signal<boolean>(false)

export const shouldCollect = computed(
	() => !config.value.hideWarrior || job.value === 0 || isWorker(job.value),
)

let lastLogUpdate = 0

export type Item = {
	readonly name: string
	readonly place: { readonly [place: string]: readonly string[] }
}

type History = readonly Item[]

export const history = storageSignal<History>(
	SESSION,
	'item-history',
	old => old ?? [],
)

const addItem = (itemName: string) => {
	const filtered = history.value.filter(value => value.name !== itemName)
	history.value = [{ name: itemName, place: {} }, ...filtered].slice(0, 100)

	lastLogUpdate = Date.now()
}

const addExist = (found: Exist) => {
	const now = Date.now()
	if (now - lastLogUpdate > 700) return

	const first = history.value[0]
	if (first == null) return

	lastLogUpdate = now

	const orig = first.place[found.place] ?? []
	const ins = `${found.count}개${found.tab == null ? '' : `(${found.tab})`}`
	if (orig.includes(ins)) return

	history.value = [
		{
			name: first.name,
			place: {
				...first.place,
				[found.place]: orig.concat([ins]),
			},
		},
		...history.value.slice(1),
	]
}

export const removeItem = (itemName: string): void => {
	history.value = history.value.filter(value => value.name !== itemName)
}

const onLine = action((line: Line) => {
	if (config.value.debugMode) {
		const myLog = me(line, user.value)
		if (myLog != null) console.log(myLog)
	}

	const nextJob = jobNumber(line, user.value)
	if (nextJob != null) {
		job.value = nextJob
		return
	}

	const nextFishing = fish(line, user.value)
	if (nextFishing != null) {
		fishing.value = nextFishing
		return
	}

	if (!shouldCollect.value) {
		return
	}

	const itemName = itemQuery(line)
	if (itemName != null) {
		addItem(itemName)

		if (config.value.tartoPopup) openTarto(itemName)
		return
	}

	const found = existsQuery(line)
	if (found != null) {
		addExist(found)
	}
})

const listener: Listener = {
	onLine,
	onUser: val => {
		user.value = val
	},
	onInCombatChange: val => {
		inCombat.value = val
	},
}

export const listen: () => () => void = () => {
	const ws = websocket(listener)
	if (ws != null) return ws

	return plugin(listener)
}
