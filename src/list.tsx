import { useEffect, useState } from 'preact/hooks'

import { useHistory } from './history.tsx'
import { usePopup } from './popup.tsx'
import { useConfig } from './config.tsx'
import { tartoUrl, Item } from './item.tsx'
import { useItemQueryFilter, useExistsItemQueryFilter } from './filters.ts'

export const List = () => {
	const [history, modifyHistory] = useHistory()
	const openPopup = usePopup()
	const itemName = useItemQueryFilter()
	const exists = useExistsItemQueryFilter()
	const tarto = useConfig('tartoPopup')[0]
	const [lastItemName, setLastItemName] = useState(itemName)
	const [existsCache, setExistsCache] = useState(
		{} as {
			readonly [itemName: string]: {
				readonly [place: string]: readonly string[]
			}
		},
	)
	const [lastLogUpdate, setLastLogUpdate] = useState(0)

	useEffect(() => {
		setLastLogUpdate(Date.now())
	}, [itemName, exists?.place, exists?.count, exists?.tab])

	useEffect(() => {
		if (itemName == null) return

		const newone = history.filter(value => value !== itemName)
		newone.unshift(itemName)
		modifyHistory(newone)

		if (tarto) openPopup(tartoUrl(itemName))
	}, [itemName])

	useEffect(() => {
		if (itemName != null) {
			setLastItemName(itemName)

			if (Date.now() - lastLogUpdate > 700) {
				setExistsCache(prev => ({
					...prev,
					[itemName]: {},
				}))
			}
			return
		}

		if (
			lastItemName == null ||
			exists == null ||
			Date.now() - lastLogUpdate > 700
		) {
			return
		}

		setExistsCache(prev => {
			const orig: readonly string[] =
				prev[lastItemName]?.[exists.place] || []
			const ins = `${exists.count}개(${exists.tab}탭)`

			return {
				...prev,
				[lastItemName]: {
					...prev[lastItemName],
					[exists.place]: orig.includes(ins)
						? orig
						: orig.concat([ins]),
				},
			}
		})
	}, [itemName, lastItemName, exists])

	return (
		<ul>
			{history.map(name => (
				<Item key={name} name={name} exists={existsCache[name]} />
			))}
		</ul>
	)
}
