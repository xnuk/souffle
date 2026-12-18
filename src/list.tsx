import { For } from '@preact/signals/utils'

import type { FC } from './utils/preact.ts'
import { history } from './message/filters.ts'
import { Item } from './item.tsx'

export const List: FC<{}> = () => {
	return (
		<ul>
			<For each={history} getKey={item => item.name}>
				{item => <Item item={item} />}
			</For>
		</ul>
	)
}
