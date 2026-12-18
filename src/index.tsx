import { render } from 'preact'
import { Main } from './app.tsx'
import './index.css.ts'

render(<Main />, document.body)

if (import.meta.hot != null) {
	import.meta.hot.accept('./app.tsx', mod => {
		if (mod != null) {
			const Main = mod['Main']
			render(<Main />, document.body)
		}
	})
}
