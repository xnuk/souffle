import type { FunctionComponent as FC } from 'preact'

import { useHistory } from './history.tsx'
import { Popup } from './popup.tsx'

import * as styles from './item.module.css.ts'

const tartoUrlPrefix =
	'https://ff14.tar.to/item/list/?redirect=true&quick-search-option=item&limit=2&keyword='

export const tartoUrl = (name: string) =>
	tartoUrlPrefix + encodeURIComponent(name)

const Tarto: FC<{
	name: string
	exists?: { readonly [key: string]: readonly string[] }
}> = ({ name, exists }) => (
	<Popup class={styles.linkTarto} href={tartoUrl(name)}>
		<span>{name}</span>
		{exists && <Existance exists={exists} />}
	</Popup>
)

const Existance: FC<{
	exists: { readonly [key: string]: readonly string[] }
}> = ({ exists }) => (
	<ul class={styles.existance}>
		{Object.entries(exists).map(([key, value]) => (
			<li key={key}>
				{key}: {value.join(', ')}
			</li>
		))}
	</ul>
)

export const Item: FC<{
	name: string
	exists?: { readonly [key: string]: readonly string[] }
}> = ({ name, exists }) => {
	const [history, modifyHistory] = useHistory()

	return (
		<li class={styles.item}>
			<Tarto name={name} exists={exists} />
			<button
				class={styles.deleteItemBtn}
				onClick={() => {
					modifyHistory(history.filter(value => value !== name))
				}}
			>
				✘
			</button>
		</li>
	)
}
