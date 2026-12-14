import type { Attachment } from 'svelte/attachments';

/**
 * Light and dark mode (design/Core/Colors.md, Dark Mode).
 *
 * The modes themselves are CSS: tokens.css gives every colour token light values
 * by default, dark values under `prefers-color-scheme: dark`, and lets
 * `data-og-theme="light" | "dark"` on any element fix the mode for its subtree.
 * This module is for the few places script has to know the mode:
 *
 * - Lisse draws squircle borders and highlights as SVG attributes, which can't
 *   take `var()`, so their colours are read from CSS here and redrawn when the
 *   mode changes.
 * - Menus, tooltips, selects and modals are portalled to the end of the page,
 *   out of any themed subtree, so they copy the mode of the element that opened
 *   them.
 */

export type Theme = 'light' | 'dark';

/** The attribute that fixes the mode of an element and everything inside it. */
export const THEME_ATTRIBUTE = 'data-og-theme';

let version = $state(0);
let watching = false;

function bump() {
	version++;
}

/**
 * Starts watching for anything that could change a mode: the system's
 * appearance, and `data-og-theme` being set anywhere on the page.
 */
function watch() {
	if (watching || typeof window === 'undefined') return;
	watching = true;
	window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', bump);
	new MutationObserver(bump).observe(document.documentElement, {
		attributes: true,
		attributeFilter: [THEME_ATTRIBUTE],
		subtree: true
	});
}

/**
 * A number that changes whenever a mode might have changed. Read it inside an
 * effect to re-run it then.
 */
export function themeVersion(): number {
	watch();
	return version;
}

/** The mode an element is drawn in, from its computed `color-scheme`. */
export function themeOf(element: Element): Theme {
	const scheme = getComputedStyle(element).colorScheme;
	return /\bdark\b/.test(scheme) && !/\blight\b/.test(scheme) ? 'dark' : 'light';
}

/**
 * Resolves a colour that may be a `var(--og-…)` reference against an element,
 * for drawing it somewhere CSS variables don't reach.
 */
export function resolveColor(color: string, element: Element): string {
	const match = /^var\((--[\w-]+)\)$/.exec(color.trim());
	if (!match) return color;
	return getComputedStyle(element).getPropertyValue(match[1]).trim() || 'transparent';
}

/**
 * Gives a portalled element the mode of the element it belongs to, and keeps it
 * in step if that mode changes.
 *
 * ```svelte
 * <Menu.Content {@attach followTheme(() => document.getElementById(triggerId))}>
 * ```
 */
export function followTheme(anchor: () => Element | null | undefined): Attachment<HTMLElement> {
	return (node) => {
		$effect(() => {
			themeVersion();
			const source = anchor();
			if (!source) return;
			const theme = themeOf(source);
			// Only write when it changes: the write is itself a change we watch for.
			if (node.getAttribute(THEME_ATTRIBUTE) !== theme) node.setAttribute(THEME_ATTRIBUTE, theme);
		});
	};
}
