import type { FC } from './utils/preact.ts'

import { history, type Item as EntryItem } from './message/filters.ts'
import { Popup } from './popup.tsx'

import * as styles from './item.module.css.ts'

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
				onClick={() => {
					history.value = history.value.filter(
						value => value.name !== item.name,
					)
				}}
			>
				✘
			</button>
		</li>
	)
}
