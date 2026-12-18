import { computed } from '@preact/signals'
import { Show } from '@preact/signals/utils'

import type { FC } from './utils/preact.ts'
import { config, setConfig } from './config.ts'

import { container, text } from './layout-mode.module.css.ts'

const layoutMode = computed(() => config.value.layoutMode)

export const LayoutMode: FC<{}> = () => (
	<Show when={layoutMode}>
		<div
			onClick={() => {
				setConfig('layoutMode', false)
			}}
			class={container}
		>
			<span class={text}>클릭 시 크기 조정 모드가 해제됩니다.</span>
		</div>
	</Show>
)
