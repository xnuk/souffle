import { computed } from '@preact/signals'
import { Show } from '@preact/signals/utils'

import type { FC } from './utils/preact.ts'
import { job } from './message/filters.ts'
import { isValidJob } from './jobs.ts'

import * as toggle from './toggle-btn.module.css.ts'

const jobOrNull = computed(() => (isValidJob(job.value) ? job.value : null))

export const JobIcon: FC<{}> = () => (
	<Show
		when={jobOrNull}
		fallback={<span class={toggle.buttonJobFallback}>설정</span>}
	>
		{num => (
			<div class={toggle.buttonJobIcon}>
				{String.fromCharCode(0xf000 + num)}
			</div>
		)}
	</Show>
)
