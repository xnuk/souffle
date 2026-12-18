interface ViteHotContext {
	dispose(cb: (data: any) => void): void
}

interface ImportMeta {
	url: string
	hot?: ViteHotContext
}
