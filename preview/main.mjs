import MarkdownIt from 'markdown-it';
import OpticmFencePlugin from '../src/main';

const longFunction = (name, first, count) => [
	`	int ${name}() {`,
	...Array.from({ length: count }, (_, index) => `		int value${first + index} = ${first + index};`),
	'\t\tSystem.out.println("This deliberately long line checks wrapped print output without changing the guide image dimensions.");',
	`		return value${first};`,
	'	}',
].join('\n');
const functionCode = [
	'class Functions {',
	longFunction('first', 0, 20),
	longFunction('second', 20, 20),
	'}',
].join('\n');
const markdown = [
	`~~~java-o title:"Example.java" ln:27 hl:28-29
void main() {
	int value = 10;
	System.out.println(value);
}
~~~`,
	`~~~java-o title:"Function numbers" ln:function hl:12-14,46
${functionCode}
~~~`,
	`~~~java-o title:"No line numbers" ln:false
void main() {
	int value = 10;
	System.out.println(value);
}
~~~`,
].join('\n\n');
const parser = new MarkdownIt('commonmark');
const note = { path: 'preview.md' };
const plugin = new OpticmFencePlugin();
plugin.app = {
	vault: {
		getFileByPath: path => path === note.path ? note : null,
		cachedRead: () => Promise.resolve(markdown),
	},
};
plugin.onload();

async function render() {
	const status = document.querySelector('#status');
	try {
		for (const output of document.querySelectorAll('.preview')) {
			const rendered = new DOMParser().parseFromString(parser.render(markdown), 'text/html');
			output.replaceChildren(...rendered.body.childNodes);
			await plugin.postProcess(output, {
				sourcePath: note.path,
				displayMode: true,
				getSectionInfo: () => output.classList.contains('print') ? null : { text: markdown, lineStart: 0 },
				addChild: () => {},
			});
		}
		status.textContent = document.querySelector('.opticm-fence-source:not([hidden])')
			? 'A Java block fell back to plain code. See the browser console.'
			: '';
	} catch (error) {
		console.error(error);
		status.textContent = 'Preview failed. See the browser console.';
	}
}

void render();
