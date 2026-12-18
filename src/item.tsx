import type { FC, Children } from './utils/preact.ts'

import { type Item as EntryItem, removeItem } from './message/filters.ts'
import { tartoUrl, openTarto, popupName } from './popup.ts'

import * as styles from './item.module.css.ts'

const Popup: FC<{
	name: string
	class: string
	children: Children
}> = ({ name, class: cn, children }) => (
	<a
		class={cn}
		href={tartoUrl(name)}
		target={popupName}
		onClick={event => {
			event.preventDefault()
			openTarto(name)
		}}
	>
		{children}
	</a>
)

export const Item: FC<{ item: EntryItem }> = ({ item }) => {
	const places = Object.entries(item.place)

	return (
		<li class={styles.item}>
			<Popup class={styles.linkTarto} name={item.name}>
				<span>{item.name}</span>
				{places.length > 0 && (
					<ul class={styles.existance}>
						{places.map(([key, value]) => (
							<li key={key}>
								{key}: {value.join(', ')}
							</li>
						))}
					</ul>
				)}
			</Popup>
			<button
				class={styles.deleteItemBtn}
				onClick={() => removeItem(item.name)}
			>
				✘
			</button>
		</li>
	)
}
