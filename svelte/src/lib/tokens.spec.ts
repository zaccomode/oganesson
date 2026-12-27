import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { backgroundPalette, iconSize, motion, palette, radius, typography } from './tokens';

const tokensCss = readFileSync(new URL('./styles/tokens.css', import.meta.url), 'utf8');
const typographyCss = readFileSync(new URL('./styles/typography.css', import.meta.url), 'utf8');

/** Value of a custom property as declared in tokens.css (first declaration). */
function cssVar(name: string, css = tokensCss): string | undefined {
	const match = css.match(new RegExp(`${name}:\\s*([^;]+);`));
	return match?.[1].trim();
}

/** The body of the first block whose selector list starts with `selector`. */
function block(selector: string): string {
	const start = tokensCss.indexOf(selector);
	const open = tokensCss.indexOf('{', start);
	let depth = 0;
	for (let i = open; i < tokensCss.length; i++) {
		if (tokensCss[i] === '{') depth++;
		if (tokensCss[i] === '}' && --depth === 0) return tokensCss.slice(open + 1, i);
	}
	return '';
}

const modes = {
	light: block(":root,\n[data-og-theme='light']"),
	dark: block("[data-og-theme='dark']")
};
const darkMedia = block("\t:root:not([data-og-theme='light'])");

/** Declarations inside the first `.selector { … }` block that sets font-size. */
function rule(selector: string): Record<string, string> {
	const blocks = [...typographyCss.matchAll(new RegExp(`\\${selector}\\s*\\{([^}]*)\\}`, 'g'))];
	const body = blocks.find((b) => b[1].includes('font-size'))?.[1] ?? '';
	return Object.fromEntries(
		body
			.split(';')
			.map((d): [string, string] => {
				const [key = '', value = ''] = d.split(':').map((s) => s.trim());
				return [key, value];
			})
			.filter(([key, value]) => key && value)
	);
}

describe('tokens.ts mirrors tokens.css', () => {
	describe.each(Object.keys(modes) as (keyof typeof modes)[])('%s mode', (mode) => {
		it.each(Object.entries(palette[mode]))('--og-color-%s', (name, value) => {
			expect(cssVar(`--og-color-${name}`, modes[mode])).toBe(value);
		});

		it.each(Object.entries(backgroundPalette[mode]))('--og-bg-%s', (name, value) => {
			expect(cssVar(`--og-bg-${name}`, modes[mode])).toBe(value);
		});

		it('declares no colour missing from tokens.ts', () => {
			const declared = [...modes[mode].matchAll(/--og-color-([a-z-]+):/g)]
				.map((m) => m[1])
				.filter((name) => !/^(fg|inverse)\b/.test(name));
			expect(declared.sort()).toEqual(Object.keys(palette[mode]).sort());
		});
	});

	it('gives both modes the same palette names', () => {
		expect(Object.keys(palette.dark).sort()).toEqual(Object.keys(palette.light).sort());
		expect(Object.keys(backgroundPalette.dark).sort()).toEqual(
			Object.keys(backgroundPalette.light).sort()
		);
	});

	it('swaps the foreground and inverse roles between modes (Colors.md)', () => {
		for (const step of ['', '-secondary', '-thick-glass', '-thin-glass']) {
			expect(cssVar(`--og-color-fg${step}`, modes.light)).toBe(`var(--og-color-dark${step})`);
			expect(cssVar(`--og-color-inverse${step}`, modes.light)).toBe(`var(--og-color-white${step})`);
			expect(cssVar(`--og-color-fg${step}`, modes.dark)).toBe(`var(--og-color-white${step})`);
			expect(cssVar(`--og-color-inverse${step}`, modes.dark)).toBe(`var(--og-color-dark${step})`);
		}
	});

	it('declares the same custom properties in every mode', () => {
		const names = (css: string) => [...css.matchAll(/(--og-[a-z0-9-]+):/g)].map((m) => m[1]).sort();
		expect(names(modes.dark)).toEqual(names(modes.light));
	});

	it('repeats the dark block exactly under prefers-color-scheme', () => {
		const normalise = (css: string) => css.replace(/\s+/g, ' ').trim();
		expect(normalise(darkMedia)).toBe(normalise(modes.dark));
	});

	it('radius, icon size and motion', () => {
		expect(cssVar('--og-radius')).toBe(`${radius}px`);
		expect(cssVar('--og-icon-size')).toBe(`${iconSize}px`);
		expect(cssVar('--og-ease-out')).toBe(motion.easeOut);
		expect(cssVar('--og-duration-hover-out')).toBe(`${motion.hoverOutMs}ms`);
		expect(cssVar('--og-duration-press-out')).toBe(`${motion.pressOutMs}ms`);
		expect(cssVar('--og-duration-movement')).toBe(`${motion.movementMs}ms`);
		expect(cssVar('--og-ease-movement')).toBe(motion.easeMovement);
		expect(cssVar('--og-duration-focus-out')).toBe(`${motion.focusOutMs}ms`);
		expect(cssVar('--og-duration-menu-in')).toBe(`${motion.menuInMs}ms`);
		expect(cssVar('--og-ease-menu-in')).toBe(motion.easeMenuIn);
		expect(cssVar('--og-duration-menu-out')).toBe(`${motion.menuOutMs}ms`);
		expect(cssVar('--og-ease-menu-out')).toBe(motion.easeMenuOut);
		expect(cssVar('--og-duration-reveal-in')).toBe(`${motion.revealInMs}ms`);
		expect(cssVar('--og-ease-reveal-in')).toBe(motion.easeRevealIn);
		expect(cssVar('--og-duration-reveal-out')).toBe(`${motion.revealOutMs}ms`);
		expect(cssVar('--og-ease-reveal-out')).toBe(motion.easeRevealOut);
		expect(cssVar('--og-duration-text-in')).toBe(`${motion.textInMs}ms`);
		expect(cssVar('--og-ease-text-in')).toBe(motion.easeTextIn);
		expect(cssVar('--og-duration-text-out')).toBe(`${motion.textOutMs}ms`);
		expect(cssVar('--og-ease-text-out')).toBe(motion.easeTextOut);
		expect(cssVar('--og-stagger-text-word')).toBe(`${motion.textStaggerWordMs}ms`);
		expect(cssVar('--og-stagger-text-character')).toBe(`${motion.textStaggerCharacterMs}ms`);
		expect(cssVar('--og-duration-backdrop-in')).toBe(`${motion.backdropInMs}ms`);
		expect(cssVar('--og-duration-backdrop-out')).toBe(`${motion.backdropOutMs}ms`);
	});
});

describe('tokens.ts mirrors typography.css', () => {
	it.each(Object.entries(typography))('.og-%s', (variant, style) => {
		const decl = rule(`.og-${variant}`);
		expect(decl['font-size']).toBe(`${style.size}px`);
		expect(decl['line-height']).toBe(`${style.lineHeight}px`);
		if (decl['font-weight']) expect(decl['font-weight']).toBe(String(style.weight));
	});
});
