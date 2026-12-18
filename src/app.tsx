import { useContext, useEffect } from 'preact/hooks'

import { useConfig } from './config.tsx'
import { List } from './list.tsx'
import { Provider } from './provider.tsx'
import { useWorkerState, useMeFilter } from './filters.ts'
import { Setting } from './setting.tsx'
import { LayoutMode } from './layout-mode.tsx'
import { InCombatContext } from './message/provider.tsx'

import * as styles from './app.module.css.ts'

import './index.css.ts'

const App = () => {
	const isWorker = useWorkerState()
	const hideWarrior = useConfig('hideWarrior')[0]
	const debugMode = useConfig('debugMode')[0]
	const hideOnCombat = useConfig('hideOnCombat')[0]
	const log = useMeFilter()
	const inCombat = useContext(InCombatContext)

	useEffect(() => {
		if (debugMode && log != null) console.log(log)
	}, [debugMode, log])

	return (
		<main
			class={`${styles.app} ${
				hideOnCombat && inCombat ? styles.hide : styles.show
			}`}
		>
			<Setting />
			{hideWarrior && !isWorker ? null : <List />}
		</main>
	)
}

export const Main = () => (
	<Provider>
		<App />
		<LayoutMode />
	</Provider>
)
