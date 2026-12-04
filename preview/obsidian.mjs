class Component {
	cleanups = [];

	register(cleanup) {
		this.cleanups.push(cleanup);
	}

	unload() {
		this.onunload?.();
		for (const cleanup of this.cleanups.splice(0).reverse()) {
			cleanup();
		}
	}
}

export class Plugin extends Component {
	registerMarkdownPostProcessor(processor) {
		this.postProcess = processor;
	}
}

export class MarkdownRenderChild extends Component {
	constructor(containerEl) {
		super();
		this.containerEl = containerEl;
		containerEl.createDiv = ({ cls, text }) => {
			const div = containerEl.ownerDocument.createElement('div');
			div.className = cls;
			div.textContent = text ?? '';
			return containerEl.appendChild(div);
		};
	}
}

// The browser preview accepts CommonMark without Obsidian front matter.
export function getFrontMatterInfo() {
	return { contentStart: 0 };
}

export function loadPrism() {
	throw new Error('Prism is unavailable in the browser preview.');
}
