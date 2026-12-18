export type Line = [
	type: string,
	timestamp: string,
	subtype: string,
	...message: string[],
	guid: string,
]

export interface User {
	id: string
	name: string
}

export interface Listener {
	onLine?: (line: Line) => void
	onUser?: (user: User) => void
	onInCombatChange?: (inCombat: boolean) => void
}

export const delay = (ms: number = 300): Promise<void> =>
	new Promise(ok => setTimeout(ok, ms))
