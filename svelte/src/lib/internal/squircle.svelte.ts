import { smoothCorners, type EffectsConfig, type SmoothCornersAction } from '@lisse/svelte';
import type { Attachment } from 'svelte/attachments';
import { cornerSmoothing, minSquircleRadius } from '../tokens.js';
import { resolveColor, themeVersion } from './theme.svelte.js';

/**
 * The "Acrylic (Elevated)" edge shared by menus, selects, toolbar groups, dialogs
 * and sheets, drawn along the squircle: in light mode a white inner highlight
 * along the top, in dark mode a White Thin Glass border instead (Colors.md,
 * Elevated Surfaces). The colours are tokens, resolved per element and redrawn
 * when the mode changes; the drop shadow stays a CSS `box-shadow` on the rounded
 * element (Shapes.md).
 *
 * Kept in one place so every elevated surface changes together.
 */
export const elevatedEffects: EffectsConfig = {
	innerShadow: {
		offsetX: 0,
		offsetY: 1,
		blur: 6,
		spread: 0,
		color: 'var(--og-elevated-highlight)',
		opacity: 1
	},
	innerBorder: { width: 1, color: 'var(--og-elevated-border)', opacity: 1 }
};

/** Whether a resolved colour draws nothing, so Lisse can skip it. */
function isInvisible(color: string): boolean {
	return (
		color === 'transparent' ||
		/^rgba\([^)]*,\s*0(\.0+)?\s*\)$/.test(color) ||
		/\/\s*0%?\s*\)$/.test(color)
	);
}

/**
 * Resolves `var(--…)` colours in an effects config against an element, because
 * Lisse writes colours into SVG attributes, where `var()` doesn't work.
 */
export function resolveEffects(
	effects: EffectsConfig | undefined,
	element: Element
): EffectsConfig | undefined {
	if (!effects) return effects;
	const resolve = <T extends { color: unknown; opacity: number }>(paint: T): T => {
		if (typeof paint.color !== 'string') return paint;
		const color = resolveColor(paint.color, element);
		return { ...paint, color, opacity: isInvisible(color) ? 0 : paint.opacity };
	};
	const out: EffectsConfig = {};
	for (const [key, value] of Object.entries(effects) as [keyof EffectsConfig, unknown][]) {
		if (Array.isArray(value)) (out as Record<string, unknown>)[key] = value.map(resolve);
		else if (value && typeof value === 'object' && 'color' in value)
			(out as Record<string, unknown>)[key] = resolve(value as { color: unknown; opacity: number });
		else (out as Record<string, unknown>)[key] = value;
	}
	return out;
}

export interface SquircleOptions {
	/**
	 * Corner radius in px. Defaults to the element's computed CSS
	 * `border-radius` when it mounts, so CSS stays the source of truth.
	 */
	radius?: number;
	/** 0 (plain arc) to 1. Defaults to the spec's 0.6. */
	smoothing?: number;
	/**
	 * Borders and shadows drawn by Lisse's SVG overlay. `clip-path` cuts off
	 * CSS `border`, `box-shadow` and `outline`, so squircled elements must
	 * draw them here instead.
	 */
	effects?: EffectsConfig;
}

/**
 * Resolves the radius to use, or `null` when the element should keep a plain
 * CSS border-radius (Shapes.md: squircles only from 8px).
 */
export function resolveRadius(explicit: number | undefined, computed: string): number | null {
	const radius = explicit ?? parseFloat(computed);
	if (!Number.isFinite(radius) || radius < minSquircleRadius) return null;
	return radius;
}

/**
 * Smooth ("squircle") corners per design/Core/Shapes.md, using Lisse.
 *
 * ```svelte
 * <div class="card" {@attach squircle()}>…</div>
 * <button {@attach squircle(() => ({ effects: { shadow } }))}>…</button>
 * ```
 *
 * The element keeps its CSS `border-radius` while server-rendered and before
 * hydration, then switches to a smooth-cornered `clip-path` in the browser.
 * Options are read reactively: pass a getter to update effects in place.
 */
export function squircle(
	options: SquircleOptions | (() => SquircleOptions) = {}
): Attachment<HTMLElement> {
	const get = typeof options === 'function' ? options : () => options;

	return (node) => {
		// Read before Lisse (or we) touch the element's styles.
		const computedRadius = getComputedStyle(node).borderTopLeftRadius;
		const inlineRadius = node.style.borderRadius;
		let handle: SmoothCornersAction | null = null;

		$effect(() => {
			const { radius: explicit, smoothing = cornerSmoothing, effects } = get();
			const radius = resolveRadius(explicit, computedRadius);

			if (radius === null) {
				handle?.destroy();
				handle = null;
				node.style.borderRadius = inlineRadius;
				return;
			}

			// Token colours depend on the element's mode, so redraw when a mode changes.
			themeVersion();
			const config = {
				corners: { radius, smoothing },
				effects: resolveEffects(effects, node),
				// We pass borders/shadows explicitly so they can change with state;
				// Lisse's one-off extraction of CSS borders would go stale.
				autoEffects: false
			};
			// The squircle clip-path replaces the rounded rect; a CSS radius would
			// shave the smooth corners slightly.
			node.style.borderRadius = '0';
			if (handle) handle.update(config);
			else handle = smoothCorners(node, config);
		});

		return () => {
			handle?.destroy();
			node.style.borderRadius = inlineRadius;
		};
	};
}
