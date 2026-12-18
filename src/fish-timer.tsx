import {
	computed,
	useSignal,
	useSignalEffect,
	useComputed,
} from '@preact/signals'
import { Show } from '@preact/signals/utils'

import type { FC } from './utils/preact'
import { fishing, job } from './message/filters.ts'
import { fisher } from './jobs.ts'

import * as styles from './fish-timer.module.css.ts'

const isFisher = computed(() => job.value === fisher || job.value === 0)

export const FishTimer: FC<{}> = () => {
	const startTime = useSignal<number | null>(null)
	const endTime = useSignal<number | null>(null)
	const show = useSignal(false)
	const ms = useSignal(0)

	const label = useComputed(() => `${(ms.value / 1000).toFixed(1)}s`)

	useSignalEffect(() => {
		// DO NOT TRUST TIMESTAMP VALUE FROM LOG
		if (fishing.value === 'start') {
			startTime.value = Date.now()
			endTime.value = null
			show.value = true
			return
		}

		endTime.value = Date.now()
		const timeout = setTimeout(() => (show.value = false), 2500)
		return () => clearTimeout(timeout)
	})

	useSignalEffect(() => {
		const start = startTime.value
		const end = endTime.value
		if (start == null) return
		if (end != null) {
			ms.value = end - start
			return
		}

		ms.value = 0

		const timeout = setInterval(() => {
			const elapsed = Date.now() - start
			ms.value = elapsed

			// No fishing takes longer than 60s
			if (elapsed > 60000) {
				clearInterval(timeout)
				show.value = false
			}
		}, 200)

		return () => clearInterval(timeout)
	})

	return (
		<Show when={isFisher}>
			<div
				class={`${styles.timer} ${show.value ? styles.show : styles.hide}`}
			>
				{label}
			</div>
		</Show>
	)
}
