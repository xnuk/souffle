import { hydrate, render } from 'preact'
import { Main } from './app.tsx'
import './index.css.ts'
;(import.meta.hot != null ? hydrate : render)(<Main />, document.body)
