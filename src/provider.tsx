import type { FunctionComponent as FC } from 'preact'

import { MessageProvider } from './message/provider.tsx'
import { HistoryProvider } from './history.tsx'
import { PopupProvider } from './popup.tsx'
import { ConfigProvider } from './config.tsx'

const injectProviders =
	(...providers: FC<{}>[]): FC<{}> =>
	({ children }) =>
		providers.reduceRight(
			(children, Provider) => <Provider children={children} />,
			<>{children}</>,
		)

export const Provider = /* @__PURE__ */ injectProviders(
	ConfigProvider,
	MessageProvider,
	HistoryProvider,
	PopupProvider,
)
