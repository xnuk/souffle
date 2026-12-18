import { computed } from '@preact/signals'
import { Show } from '@preact/signals/utils'

import type { FC } from './utils/preact.ts'
import { job } from './message/filters.ts'
import { iconViewbox, icons } from './jobs.ts'

import * as toggle from './toggle-btn.module.css.ts'

const path = computed(() => icons[job.value])

export const JobIcon: FC<{}> = () => (
	<Show
		when={path}
		fallback={<span class={toggle.buttonJobFallback}>설정</span>}
	>
		{path => (
			<svg class={toggle.buttonJobIcon} viewBox={iconViewbox}>
				<path d={path} />
			</svg>
		)}
	</Show>
)
