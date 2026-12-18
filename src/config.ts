import { LOCAL, storageSignal } from './storage.ts'

const defaultConfig = {
	version: 1,
	tartoPopup: false,
	debugMode: false,
	hideWarrior: false,
	hideOnCombat: false,
	layoutMode: false,
}

export type Config = typeof defaultConfig

export const config = storageSignal<Readonly<Config>>(LOCAL, 'config', old =>
	old?.version === defaultConfig.version
		? { ...defaultConfig, ...old }
		: defaultConfig,
)

export const setConfig = <K extends keyof Config>(key: K, value: Config[K]) => {
	config.value = { ...config.value, [key]: value }
}
