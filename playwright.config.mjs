import process from 'node:process';
import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: './tests',
	testMatch: '**/*.spec.mjs',
	outputDir: 'temp/playwright-results',
	reporter: 'list',
	use: {
		baseURL: 'http://127.0.0.1:8000',
		browserName: 'chromium',
	},
	webServer: {
		command: 'yarn preview',
		url: 'http://127.0.0.1:8000/',
		reuseExistingServer: !process.env.CI,
		timeout: 120_000,
	},
});
