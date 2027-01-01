import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as {
	sideEffects: string[];
	svelte: string;
};
const entry = readFileSync(new URL('./index.ts', import.meta.url), 'utf8');

describe('package.json sideEffects', () => {
	// An array marks every file it leaves out as side-effect free, and bundlers
	// such as Rolldown then drop the entry's bare `import './styles/index.css'`,
	// shipping apps without the global styles (#60).
	it('keeps the entry module, which imports the global styles', () => {
		expect(entry).toMatch(/^import '\.\/styles\/index\.css';/m);
		expect(pkg.sideEffects).toContain('./dist/src/index.js');
		expect(pkg.sideEffects).toContain('**/*.css');
		expect(pkg.svelte).toBe('./dist/src/index.js');
	});
});
