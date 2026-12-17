import { hydrate, render } from 'preact'
import { Main } from './app'
import './index.css.ts'
;(import.meta.hot ? hydrate : render)(<Main />, document.body)
