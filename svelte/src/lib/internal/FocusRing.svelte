<!--
@component
The focus indicator for a squircled control (design/Inputs/Focus & State.md): a
0.5px Dark Secondary line just inside the control's edge, following its smooth
corners. It's drawn here, as a sibling of the control, because the control is
clipped to its squircle and CSS borders and outlines would be cut off.

Place it inside a `position: relative` element exactly the size of the control
and pass that size in. It's hidden by default and fades out over
`--og-duration-focus-out`. Show it from CSS (e.g. on `:focus-visible` or
`:focus-within`) instantly:

    opacity: 1;
    transition-duration: 0s;

Its colour comes from `--og-focus-color`.
-->
<script lang="ts">
	import { generatePath } from '@lisse/core';
	import { cornerSmoothing, minSquircleRadius } from '../tokens.js';

	interface Props {
		width: number;
		height: number;
		/** The control's corner radius. */
		radius: number;
	}

	let { width, height, radius }: Props = $props();

	const LINE = 0.5;

	// The stroke is centred on its path, so inset the path by half its width.
	const line = $derived(
		width > 0 && height > 0
			? generatePath(width - LINE, height - LINE, {
					radius: Math.max(0, radius - LINE / 2),
					smoothing: radius >= minSquircleRadius ? cornerSmoothing : 0
				})
			: ''
	);
</script>

{#if line}
	<svg class="og-focus-ring" aria-hidden="true" {width} {height} viewBox="0 0 {width} {height}">
		<path d={line} stroke-width={LINE} transform="translate({LINE / 2} {LINE / 2})" />
	</svg>
{/if}

<style>
	.og-focus-ring {
		position: absolute;
		left: 0;
		top: 0;
		z-index: 2;
		overflow: visible;
		pointer-events: none;
		opacity: 0;
		transition: opacity var(--og-duration-focus-out) var(--og-ease-out);
	}

	path {
		fill: none;
		stroke: var(--og-focus-color);
	}
</style>
