import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin'
import type { UserConfig } from 'vite'

const config: UserConfig = {
	base: './',
	plugins: [vanillaExtractPlugin()],
	build: {
		target: 'chrome95',
		assetsDir: './',
	},
}

export default config
