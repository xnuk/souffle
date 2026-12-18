import { computed } from '@preact/signals'
import { Show } from '@preact/signals/utils'

import { config } from './config.ts'
import { inCombat, shouldCollect, listen } from './message/filters.ts'

import { List } from './list.tsx'
import { Setting } from './setting.tsx'
import { LayoutMode } from './layout-mode.tsx'

import * as styles from './app.module.css.ts'

const hide = computed(() => config.value.hideOnCombat && inCombat.value)

const App = () => (
	<main class={`${styles.app} ${hide.value ? styles.hide : styles.show}`}>
		<Setting />
		<Show when={shouldCollect}>
			<List />
		</Show>
	</main>
)

export const Main = () => (
	<>
		<App />
		<LayoutMode />
	</>
)

const listener = listen()

if (import.meta.hot != null) {
	import.meta.hot.dispose(listener)
}
