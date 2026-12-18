import type { FC, Children } from './utils/preact.ts'

const popupName = 'souffle-popup'
let popup: Window | null = null

const tartoUrlPrefix =
	'https://ff14.tar.to/item/list/?redirect=true&quick-search-option=item&limit=2&keyword='

const tartoUrl = (name: string) => tartoUrlPrefix + encodeURIComponent(name)

export const openTarto = (name: string) => {
	if (popup != null) {
		popup.close()
	}

	const pop = window.open(tartoUrl(name), popupName, 'width=700,height=700')
	pop?.focus()
	popup = pop
}

export const Popup: FC<{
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
