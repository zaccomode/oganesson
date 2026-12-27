/**
 * Oganesson design tokens for JavaScript.
 *
 * Mirrors src/lib/styles/tokens.css, which is the source of truth for styling;
 * tokens.spec.ts fails if the two drift apart. Prefer the CSS custom properties
 * (`var(--og-…)`) in styles; use these where you need values in script.
 */

/**
 * The palette in each mode (design/Core/Colors.md; Color Palette (Light) and
 * (Dark).sketchframe). In CSS the active mode's values are `--og-color-<name>`;
 * the `--og-color-fg-*` and `--og-color-inverse-*` roles point at Dark and White
 * (swapped in dark mode).
 */
export const palette = {
	light: {
		dark: '#21252b',
		'dark-secondary': 'rgba(33, 37, 43, 0.6)',
		'dark-thick-glass': 'rgba(33, 37, 43, 0.141)',
		'dark-thin-glass': 'rgba(33, 37, 43, 0.059)',

		white: '#ffffff',
		'white-secondary': 'rgba(255, 255, 255, 0.6)',
		'white-thick-glass': 'rgba(255, 255, 255, 0.141)',
		'white-thin-glass': 'rgba(255, 255, 255, 0.059)',

		primary: '#5155ef',
		'primary-secondary': 'rgba(81, 85, 239, 0.6)',
		'primary-thick-glass': 'rgba(81, 85, 239, 0.2)',
		'primary-thin-glass': 'rgba(81, 85, 239, 0.102)',

		danger: '#ce1e0c',
		'danger-secondary': 'rgba(206, 30, 12, 0.6)',
		'danger-thick-glass': 'rgba(206, 30, 12, 0.141)',
		'danger-thin-glass': 'rgba(206, 30, 12, 0.078)',

		'blood-orange': '#ce2c2c',
		'blood-orange-secondary': 'rgba(206, 44, 44, 0.6)',
		'blood-orange-thick-glass': 'rgba(206, 44, 44, 0.2)',
		'blood-orange-thin-glass': 'rgba(206, 44, 44, 0.102)',

		tangerine: '#d75a30',
		'tangerine-secondary': 'rgba(215, 90, 48, 0.6)',
		'tangerine-thick-glass': 'rgba(215, 90, 48, 0.2)',
		'tangerine-thin-glass': 'rgba(215, 90, 48, 0.102)',

		corn: '#c4872d',
		'corn-secondary': 'rgba(196, 135, 45, 0.6)',
		'corn-thick-glass': 'rgba(196, 135, 45, 0.2)',
		'corn-thin-glass': 'rgba(196, 135, 45, 0.102)',

		sage: '#1d9e75',
		'sage-secondary': 'rgba(29, 158, 117, 0.6)',
		'sage-thick-glass': 'rgba(29, 158, 117, 0.141)',
		'sage-thin-glass': 'rgba(29, 158, 117, 0.078)',

		cyan: '#239ec2',
		'cyan-secondary': 'rgba(35, 158, 194, 0.6)',
		'cyan-thick-glass': 'rgba(35, 158, 194, 0.2)',
		'cyan-thin-glass': 'rgba(35, 158, 194, 0.102)',

		navy: '#2d50c9',
		'navy-secondary': 'rgba(45, 80, 201, 0.6)',
		'navy-thick-glass': 'rgba(45, 80, 201, 0.2)',
		'navy-thin-glass': 'rgba(45, 80, 201, 0.102)',

		lavender: '#7f77dc',
		'lavender-secondary': 'rgba(127, 119, 220, 0.6)',
		'lavender-thick-glass': 'rgba(127, 119, 220, 0.2)',
		'lavender-thin-glass': 'rgba(127, 119, 220, 0.102)'
	},
	dark: {
		dark: '#21252b',
		'dark-secondary': 'rgba(33, 37, 43, 0.502)',
		'dark-thick-glass': 'rgba(33, 37, 43, 0.349)',
		'dark-thin-glass': 'rgba(33, 37, 43, 0.2)',

		white: '#ffffff',
		'white-secondary': 'rgba(255, 255, 255, 0.502)',
		'white-thick-glass': 'rgba(255, 255, 255, 0.161)',
		'white-thin-glass': 'rgba(255, 255, 255, 0.122)',

		primary: '#696cf6',
		'primary-secondary': 'rgba(105, 108, 246, 0.502)',
		'primary-thick-glass': 'rgba(105, 108, 246, 0.349)',
		'primary-thin-glass': 'rgba(105, 108, 246, 0.2)',

		danger: '#f64e3d',
		'danger-secondary': 'rgba(246, 78, 61, 0.502)',
		'danger-thick-glass': 'rgba(246, 78, 61, 0.349)',
		'danger-thin-glass': 'rgba(246, 78, 61, 0.2)',

		'blood-orange': '#e94444',
		'blood-orange-secondary': 'rgba(233, 68, 68, 0.502)',
		'blood-orange-thick-glass': 'rgba(233, 68, 68, 0.349)',
		'blood-orange-thin-glass': 'rgba(233, 68, 68, 0.2)',

		tangerine: '#ee7248',
		'tangerine-secondary': 'rgba(238, 114, 72, 0.502)',
		'tangerine-thick-glass': 'rgba(238, 114, 72, 0.349)',
		'tangerine-thin-glass': 'rgba(238, 114, 72, 0.2)',

		corn: '#e0a348',
		'corn-secondary': 'rgba(224, 163, 72, 0.502)',
		'corn-thick-glass': 'rgba(224, 163, 72, 0.349)',
		'corn-thin-glass': 'rgba(224, 163, 72, 0.2)',

		sage: '#2fc495',
		'sage-secondary': 'rgba(47, 196, 149, 0.502)',
		'sage-thick-glass': 'rgba(47, 196, 149, 0.349)',
		'sage-thin-glass': 'rgba(47, 196, 149, 0.2)',

		cyan: '#239ec2',
		'cyan-secondary': 'rgba(35, 158, 194, 0.502)',
		'cyan-thick-glass': 'rgba(35, 158, 194, 0.349)',
		'cyan-thin-glass': 'rgba(35, 158, 194, 0.2)',

		navy: '#7592f6',
		'navy-secondary': 'rgba(117, 146, 246, 0.502)',
		'navy-thick-glass': 'rgba(117, 146, 246, 0.349)',
		'navy-thin-glass': 'rgba(117, 146, 246, 0.2)',

		lavender: '#9188f0',
		'lavender-secondary': 'rgba(145, 136, 240, 0.502)',
		'lavender-thick-glass': 'rgba(145, 136, 240, 0.349)',
		'lavender-thin-glass': 'rgba(145, 136, 240, 0.2)'
	}
} as const;

/** The light palette. Use `palette` for both modes. */
export const colors = palette.light;

export type ColorToken = keyof typeof palette.light;

export type ColorMode = keyof typeof palette;

/** Backgrounds per mode: `--og-bg-1`, `--og-bg-acrylic` (Background 2) and `--og-bg-elevated` (Background 3). */
export const backgroundPalette = {
	light: {
		'1': '#f2f4f4',
		acrylic: 'rgba(255, 255, 255, 0.702)',
		elevated: 'rgba(255, 255, 255, 0.702)'
	},
	dark: {
		'1': '#161719',
		acrylic: 'rgba(41, 42, 44, 0.702)',
		elevated: 'rgba(106, 106, 106, 0.502)'
	}
} as const;

/** The light backgrounds. Use `backgroundPalette` for both modes. */
export const backgrounds = backgroundPalette.light;

export const typography = {
	'large-title': { font: 'sans', size: 28, lineHeight: 34, weight: 600 },
	title: { font: 'sans', size: 18, lineHeight: 22, weight: 500 },
	'title-2': { font: 'sans', size: 16, lineHeight: 20, weight: 500 },
	label: { font: 'sans', size: 14, lineHeight: 18, weight: 400 },
	'small-label': { font: 'sans', size: 12, lineHeight: 15, weight: 400 },
	subtitle: { font: 'mono', size: 11, lineHeight: 14, weight: 400 },
	caption: { font: 'mono', size: 9, lineHeight: 12, weight: 400 }
} as const;

export type TextVariant = keyof typeof typography;

export const radius = 8;
/** Corner smoothing used throughout the Sketch files (Figma's 60% "iOS" preset). */
export const cornerSmoothing = 0.6;
/** Radii below this use plain CSS border-radius instead of squircles (Shapes.md). */
export const minSquircleRadius = 8;

export const iconSize = 16;

export const motion = {
	easeOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
	hoverOutMs: 500,
	pressOutMs: 1000,
	/** Movement such as a prominent button's raise: the same both ways. */
	movementMs: 150,
	easeMovement: 'ease-out',
	/** The focus indicator appears instantly and fades out over this. */
	focusOutMs: 500,
	/** Menus, select menus and modals: a decelerating entrance, a quicker ease-in-out exit. */
	menuInMs: 200,
	easeMenuIn: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
	menuOutMs: 150,
	easeMenuOut: 'cubic-bezier(0.645, 0.045, 0.355, 1)',
	/** Content appearing or disappearing within its parent, such as a conditional form field. */
	revealInMs: 200,
	easeRevealIn: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
	revealOutMs: 150,
	easeRevealOut: 'cubic-bezier(0.645, 0.045, 0.355, 1)',
	/** Text that changes: each word or character blurs and fades out, and in, after a short stagger. */
	textInMs: 300,
	easeTextIn: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
	textOutMs: 300,
	easeTextOut: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
	textStaggerWordMs: 30,
	textStaggerCharacterMs: 15,
	/** The dimmed background behind modals fades in quickly, and out more slowly. */
	backdropInMs: 200,
	backdropOutMs: 300
} as const;
