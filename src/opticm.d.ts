declare module 'opticm/viewer' {
	export interface Viewer {
		setHighlightedLines(lines: number[]): void;
		createPrintBlock(options?: { width?: number }): Promise<HTMLElement>;
		refresh(): void;
		destroy(): void;
	}

	export function createViewer(container: HTMLElement, options: {
		value: string;
		codeLanguage: 'java';
		lineNumbers: boolean | 'function';
		lineNumberStart: number;
		rulers: boolean;
		javaAnalysis: {
			createWorker: () => Worker;
			treeSitterWasmURL: string;
			javaWasmURL: string;
		};
	}): Promise<Viewer>;
}

declare module 'opticm-fence-assets' {
	export const workerSource: string;
	export const css: string;
	export function viewerForWindow(window: Window): typeof import('opticm/viewer').createViewer;
	export const runtimeWasm: string;
	export const javaWasm: string;
}
