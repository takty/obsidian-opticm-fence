import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('#status')).toHaveText('');
	await expect(page.locator('.print .opticm-print-code')).toHaveCount(3);
});

test('preserves copied gutter number styles and hides empty gutters', async ({ page }) => {
	const numberedBlocks = page.locator('.print .opticm-print-code');
	for (const index of [0, 1]) {
		const block = numberedBlocks.nth(index);
		const styles = await block.locator('.opticm-print-number span').evaluateAll(numbers =>
			numbers.map(number => {
				const computed = getComputedStyle(number);
				return {
					color: computed.color,
					inlineColor: number.style.color,
					paddingLeft: computed.paddingLeft,
					inlinePaddingLeft: number.style.paddingLeft,
					paddingRight: computed.paddingRight,
					inlinePaddingRight: number.style.paddingRight,
					textAlign: computed.textAlign,
					inlineTextAlign: number.style.textAlign,
				};
			}),
		);

		expect(styles.length).toBeGreaterThan(0);
		for (const style of styles) {
			expect(style.color).toBe(style.inlineColor);
			expect(style.paddingLeft).toBe(style.inlinePaddingLeft);
			expect(style.paddingRight).toBe(style.inlinePaddingRight);
			expect(style.textAlign).toBe(style.inlineTextAlign);
		}
	}

	const functionNumbers = await page.locator('.print .opticm-print-code').nth(1)
		.locator('.opticm-print-number span').evaluateAll(numbers =>
			numbers.map(number => number.style.color),
		);
	expect(new Set(functionNumbers).size).toBeGreaterThan(1);

	const noNumbers = page.locator('.print .opticm-print-code').nth(2);
	await expect(noNumbers.locator('.opticm-print-number span')).toHaveCount(0);
	await expect(noNumbers.locator('.opticm-print-gutter-edge')).toHaveCount(0);
});

test('keeps guide image dimensions and text layering under generic print styles', async ({ page }) => {
	const widths = await page.locator('.preview').evaluateAll(previews =>
		previews.map(preview => preview.querySelector('.opticm-fence-block').getBoundingClientRect().width),
	);
	expect(widths[1]).toBeLessThan(widths[0]);

	const guides = await page.locator('.print .opticm-print-guide').evaluateAll(images =>
		images.map(image => {
			const bounds = image.getBoundingClientRect();
			return {
				naturalWidth: image.naturalWidth,
				naturalHeight: image.naturalHeight,
				width: bounds.width,
				height: bounds.height,
				inlineWidth: Number.parseFloat(image.style.width),
				inlineHeight: Number.parseFloat(image.style.height),
				maxWidth: getComputedStyle(image).maxWidth,
				imageZIndex: getComputedStyle(image).zIndex,
				textZIndex: getComputedStyle(image.parentElement.querySelector('.opticm-print-text')).zIndex,
			};
		}),
	);

	expect(guides.length).toBeGreaterThan(0);
	for (const guide of guides) {
		expect(guide.maxWidth).toBe('none');
		expect(guide.width).toBeCloseTo(guide.inlineWidth, 1);
		expect(guide.height).toBeCloseTo(guide.inlineHeight, 1);
		expect(guide.width / guide.height).toBeCloseTo(guide.naturalWidth / guide.naturalHeight, 2);
		expect(guide.imageZIndex).toBe('2');
		expect(guide.textZIndex).toBe('3');
	}
});

test('wraps long tab-indented lines at the output width', async ({ page }) => {
	const wrappedLine = page.locator('.print .opticm-print-line')
		.filter({ hasText: 'This deliberately long line checks wrapped print output' });
	await expect(wrappedLine).toHaveCount(2);

	const dimensions = await wrappedLine.evaluateAll(lines =>
		lines.map(line => ({
			text: line.querySelector('.opticm-print-text').textContent,
			height: line.getBoundingClientRect().height,
			imageHeight: line.querySelector('.opticm-print-guide').getBoundingClientRect().height,
		})),
	);
	for (const dimension of dimensions) {
		expect(dimension.text).toContain('\t\t');
		expect(dimension.height).toBeGreaterThan(24);
		expect(Math.abs(dimension.imageHeight - dimension.height)).toBeLessThan(0.5);
	}
});

test('keeps block-level rulers and gutter edges continuous across long function output', async ({ page }) => {
	const block = page.locator('.print .opticm-print-code').nth(1);
	const measurements = await block.evaluate(element => {
		const bounds = element.getBoundingClientRect();
		const rulers = element.querySelector('.opticm-print-rulers');
		const edge = element.querySelector('.opticm-print-gutter-edge');
		const rulerBounds = rulers.getBoundingClientRect();
		const edgeBounds = edge.getBoundingClientRect();
		return {
			rows: element.querySelectorAll('.opticm-print-row').length,
			rulerHeight: rulerBounds.height,
			edgeHeight: edgeBounds.height,
			blockHeight: bounds.height,
			rulerTop: rulerBounds.top,
			edgeTop: edgeBounds.top,
			blockTop: bounds.top,
			rulerZIndex: getComputedStyle(rulers).zIndex,
			edgeZIndex: getComputedStyle(edge).zIndex,
			highlightedRows: [...element.querySelectorAll('.opticm-print-line')]
				.filter(line => line.style.backgroundImage !== 'none').length,
		};
	});

	expect(measurements.rows).toBeGreaterThan(40);
	expect(measurements.rulerHeight).toBeCloseTo(measurements.blockHeight, 0);
	expect(measurements.edgeHeight).toBeCloseTo(measurements.blockHeight, 0);
	expect(measurements.rulerTop).toBe(measurements.blockTop);
	expect(measurements.edgeTop).toBe(measurements.blockTop);
	expect(measurements.rulerZIndex).toBe('0');
	expect(measurements.edgeZIndex).toBe('1');
	expect(measurements.highlightedRows).toBeGreaterThan(0);
});
