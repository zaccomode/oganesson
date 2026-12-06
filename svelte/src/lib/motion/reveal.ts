import type { TransitionConfig } from 'svelte/transition';
import { parseEasing } from './bezier.js';

/** Hidden, the content is scaled to this and blurred by this many pixels. */
const HIDDEN_SCALE = 0.95;
const HIDDEN_BLUR = 4;

/** Options for the `reveal` transition and `<Reveal>`. */
export interface RevealParams {
	/**
	 * The direction the content opens in. `'y'` (the default) opens its height,
	 * for content in a column; `'x'` opens its width, for content within a row,
	 * such as an icon before a label.
	 */
	axis?: RevealAxis;
	/**
	 * How far past its edges, in px, the content may paint while it animates.
	 * The motion clips the content to its box so it doesn't spill out as it
	 * opens; give a drop shadow, such as an elevated surface's, room here.
	 */
	clipMargin?: number;
}

export type RevealAxis = 'x' | 'y';

/**
 * Reveal motion (design/Core/Animations.md: Reveal Motion): for content that
 * appears or disappears within its parent, such as a conditional form field.
 * Use it as both `in:reveal` and `out:reveal`, so each direction takes its own
 * timing:
 *
 * ```svelte
 * {#if useNickname}
 * 	<div in:reveal out:reveal>…</div>
 * {/if}
 * ```
 *
 * The content fades, sharpens from a 4px blur and grows from 95% scale (from its
 * top edge) while its height, vertical padding, borders and margins open up, so
 * the content after it slides instead of jumping. In a flex or grid parent it
 * also takes up its share of the parent's row gap. The reverse on the way out.
 *
 * With `{ axis: 'x' }` it opens sideways instead, for content within a row:
 * its width, horizontal padding, borders and margins open up, it takes its share
 * of the parent's column gap, it grows from its inline-start edge, and its text
 * doesn't wrap while it runs.
 *
 * ```svelte
 * {#if selecting}
 * 	<span in:reveal={{ axis: 'x' }} out:reveal={{ axis: 'x' }}>…</span>
 * {/if}
 * ```
 *
 * Timing comes from the `--og-duration-reveal-*` and `--og-ease-reveal-*`
 * tokens as computed on the element, so reduced motion (0ms) and any override
 * apply. Prefer `<Reveal when={…}>`, which wraps this for you.
 *
 * While it runs, the blur and opacity on the element stop WebKit from blurring
 * the page behind any acrylic surface inside it. That lasts only as long as
 * the motion, and the content is fully sharp at rest.
 */
export function reveal(
	node: Element,
	params?: RevealParams,
	options?: { direction?: 'in' | 'out' | 'both' }
): TransitionConfig {
	const phase = options?.direction === 'out' ? 'out' : 'in';
	const axis: RevealAxis = params?.axis === 'x' ? 'x' : 'y';
	const style = getComputedStyle(node);

	// Reversed partway (the switch flipped back), the other direction's animation
	// is still applied, so the computed size is mid-way. Use the size measured
	// when the element was last at rest instead.
	const last = measured.get(node);
	const box = (node.getAnimations().length && last?.axis === axis && last) || measure(style, axis);
	measured.set(node, box);
	const { opacity, size, paddingStart, paddingEnd, borderStart, borderEnd } = box;
	const { marginStart, marginEnd } = box;

	// A flex or grid parent puts a gap between this and its neighbour even at
	// zero size; pull it in too. ('normal' in other layouts reads as 0.)
	const parentStyle = node.parentElement ? getComputedStyle(node.parentElement) : null;
	const gap = parentStyle ? px(axis === 'x' ? parentStyle.columnGap : parentStyle.rowGap) : 0;
	const gapBefore = node.previousElementSibling ? gap : 0;
	const gapAfter = !gapBefore && node.nextElementSibling ? gap : 0;

	const sides = axis === 'y' ? VERTICAL : style.direction === 'rtl' ? HORIZONTAL_RTL : HORIZONTAL;
	const clipMargin = Math.max(0, params?.clipMargin ?? 0);

	return {
		duration: readDuration(style.getPropertyValue(`--og-duration-reveal-${phase}`)),
		easing: parseEasing(style.getPropertyValue(`--og-ease-reveal-${phase}`)),
		css: (t, u) =>
			'overflow: clip;' +
			(clipMargin ? `overflow-clip-margin: ${clipMargin}px;` : '') +
			(axis === 'x' ? 'white-space: nowrap;' : '') +
			`transform-origin: ${sides.origin};` +
			`opacity: ${t * opacity};` +
			`filter: blur(${u * HIDDEN_BLUR}px);` +
			`scale: ${HIDDEN_SCALE + (1 - HIDDEN_SCALE) * t};` +
			`min-${sides.size}: 0;` +
			`${sides.size}: ${t * size}px;` +
			`padding-${sides.start}: ${t * paddingStart}px;` +
			`padding-${sides.end}: ${t * paddingEnd}px;` +
			`border-${sides.start}-width: ${t * borderStart}px;` +
			`border-${sides.end}-width: ${t * borderEnd}px;` +
			`margin-${sides.start}: ${t * marginStart - u * gapBefore}px;` +
			`margin-${sides.end}: ${t * marginEnd - u * gapAfter}px;`
	};
}

/** The CSS properties each axis animates. */
const VERTICAL = { size: 'height', start: 'top', end: 'bottom', origin: 'top center' } as const;
const HORIZONTAL = { size: 'width', start: 'left', end: 'right', origin: 'left center' } as const;
const HORIZONTAL_RTL = {
	size: 'width',
	start: 'right',
	end: 'left',
	origin: 'right center'
} as const;

/** An element's size and spacing along one axis at rest, as the reveal motion animates them. */
interface Box {
	axis: RevealAxis;
	opacity: number;
	size: number;
	paddingStart: number;
	paddingEnd: number;
	borderStart: number;
	borderEnd: number;
	marginStart: number;
	marginEnd: number;
}

const measured = new WeakMap<Element, Box>();

const px = (value: string) => parseFloat(value) || 0;

function measure(style: CSSStyleDeclaration, axis: RevealAxis): Box {
	if (axis === 'y') {
		return {
			axis,
			opacity: +style.opacity,
			size: px(style.height),
			paddingStart: px(style.paddingTop),
			paddingEnd: px(style.paddingBottom),
			borderStart: px(style.borderTopWidth),
			borderEnd: px(style.borderBottomWidth),
			marginStart: px(style.marginTop),
			marginEnd: px(style.marginBottom)
		};
	}
	// Start and end follow the inline direction, as `sides` does.
	const rtl = style.direction === 'rtl';
	const [l, r] = rtl ? (['Right', 'Left'] as const) : (['Left', 'Right'] as const);
	return {
		axis,
		opacity: +style.opacity,
		size: px(style.width),
		paddingStart: px(style[`padding${l}`]),
		paddingEnd: px(style[`padding${r}`]),
		borderStart: px(style[`border${l}Width`]),
		borderEnd: px(style[`border${r}Width`]),
		marginStart: px(style[`margin${l}`]),
		marginEnd: px(style[`margin${r}`])
	};
}

/** A CSS time (`200ms`, `0.2s`) in milliseconds; 0 if it can't be read. */
export function readDuration(value: string): number {
	const time = value.trim();
	const n = parseFloat(time);
	if (!Number.isFinite(n)) return 0;
	return time.endsWith('ms') ? n : time.endsWith('s') ? n * 1000 : 0;
}
