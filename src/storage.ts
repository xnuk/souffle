import { signal, effect, type Signal } from '@preact/signals'

export const SESSION = 'sessionStorage'
export const LOCAL = 'localStorage'

type StorageType = typeof SESSION | typeof LOCAL

export const storageSignal = <T = unknown>(
	type: StorageType,
	key: string,
	merge: (old: T | null) => T,
): Signal<T> => {
	const storage = window[type]
	let old: T | null = null
	try {
		const str = storage.getItem(key)
		if (str != null) old = JSON.parse(str) as T
	} catch {}

	const val = signal(merge(old))
	const eff = effect(() => {
		try {
			storage.setItem(key, JSON.stringify(val.value))
		} catch {}
	})

	if (import.meta.hot != null) {
		import.meta.hot.dispose(eff)
	}

	return val
}
