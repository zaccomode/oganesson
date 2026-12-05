<!--
@component
Text that animates when it changes (design/Core/Animations.md: Text Motion,
draft). The old text blurs and fades out as it travels one way, and the new
text sharpens and fades in from the other, using the menu motion's timing. Set
`by` to animate word by word (the default) or character by character; each
word or character follows the one before it by a short stagger. Words or
characters at the start that haven't changed stay still, so a counter only
animates the digits that change.

It renders inline, so put it inside `<Text>` or any other text. Screen readers
read the current text as one piece; add `aria-live` if a change should be
announced.

By default the text only animates when it changes. Set `animateIn` to also
animate it the first time it shows, and `animateOut` to animate it away when
it's removed.

```svelte
<Text variant="label"><TextTransition text={saving ? 'Saving…' : 'Saved'} /></Text>
<TextTransition text={count.toLocaleString()} by="character" direction="down" />
```
-->
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { isSpace, sharedPrefix, splitText, type TextTransitionUnit } from './text-transition.js';

	interface Props extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
		text: string;
		/** Animate word by word (default) or character by character. */
		by?: TextTransitionUnit;
		/** Which way the text travels: new text rises `up` into place (default) or drops `down`. */
		direction?: 'up' | 'down';
		/** Also animate the text in the first time it shows. Default false. */
		animateIn?: boolean;
		/** Also animate the text out when it's removed. Default false. */
		animateOut?: boolean;
	}

	let {
		text,
		by = 'word',
		direction = 'up',
		animateIn = false,
		animateOut = false,
		class: className,
		...rest
	}: Props = $props();

	/**
	 * One version of the text. The newest is `in` (or `still` before anything has
	 * changed); older ones are `out` until their exit finishes. `keep` leading
	 * segments are shared with the version that replaced or preceded it, and
	 * don't animate.
	 */
	interface Layer {
		id: number;
		segments: string[];
		keep: number;
		phase: 'still' | 'in' | 'out';
	}

	let nextId = 0;
	// Only the initial values are wanted here: later changes go through the effect below.
	// svelte-ignore state_referenced_locally
	let layers = $state<Layer[]>([
		{ id: nextId++, segments: splitText(text, by), keep: 0, phase: animateIn ? 'in' : 'still' }
	]);

	// svelte-ignore state_referenced_locally
	let shown = { text, by };

	$effect.pre(() => {
		if (text === shown.text && by === shown.by) return;
		const segments = splitText(text, by);
		const current = layers.at(-1)!;
		const sameText = text === shown.text;
		shown = { text, by };
		// Switching between words and characters re-splits the same text: no animation.
		if (sameText) {
			layers = [{ ...current, segments, keep: 0, phase: 'still' }];
			return;
		}
		const keep = sharedPrefix(current.segments, segments);
		layers = [
			...layers.slice(0, -1),
			{ ...current, keep: Math.max(current.keep, keep), phase: 'out' },
			{ id: nextId++, segments, keep, phase: 'in' }
		];
	});

	/** Removes an old version once its exit has finished. */
	function exit(id: number) {
		return (node: HTMLElement) => {
			const finished = node.getAnimations({ subtree: true }).map((a) => a.finished);
			let live = true;
			void Promise.all(finished)
				.catch(() => {})
				.then(() => {
					if (live) layers = layers.filter((layer) => layer.id !== id);
				});
			return () => {
				live = false;
			};
		};
	}

	/** With `animateOut`, plays the exit on every segment before the text is removed. */
	function leave(node: HTMLElement) {
		if (!animateOut) return { duration: 0 };
		node.dataset.leaving = '';
		const end = Math.max(
			0,
			...node
				.getAnimations({ subtree: true })
				.map((a) => Number(a.effect?.getComputedTiming().endTime ?? 0))
		);
		return { duration: end };
	}

	/** Each animated segment's place in the stagger, counting from the first that changes. */
	function staggerIndex(layer: Layer, i: number): number {
		let n = 0;
		for (let j = layer.keep; j < i; j++) if (!isSpace(layer.segments[j])) n++;
		return n;
	}
</script>

<span
	{...rest}
	class={['og-text-transition', className]}
	data-by={by}
	data-direction={direction}
	out:leave|global
>
	<span class="og-text-transition-label">{text}</span>
	{#each layers as layer (layer.id)}
		<span
			class="og-text-transition-layer"
			data-phase={layer.phase}
			aria-hidden="true"
			{@attach layer.phase === 'out' ? exit(layer.id) : undefined}
		>
			{#each layer.segments as segment, i (i)}
				{#if isSpace(segment)}{segment}{:else}<span
						class="og-text-transition-segment"
						data-keep={i < layer.keep ? '' : undefined}
						style:--og-text-index={staggerIndex(layer, i)}
					>
						{segment}
					</span>{/if}
			{/each}
		</span>
	{/each}
</span>

<style>
	/*
	 * Versions of the text are stacked in one grid cell, so the old one can
	 * leave from exactly where it was while the new one arrives. The container
	 * is as wide as the widest version until the old one has gone.
	 */
	.og-text-transition {
		display: inline-grid;
		max-width: 100%;
		vertical-align: bottom;
		/* How far text travels, and the delay between one segment and the next. */
		--og-text-shift: 0.3em;
		--og-text-stagger: 30ms;
	}

	.og-text-transition[data-by='character'] {
		--og-text-stagger: 15ms;
	}

	.og-text-transition[data-direction='down'] {
		--og-text-shift: -0.3em;
	}

	@media (prefers-reduced-motion: reduce) {
		.og-text-transition {
			--og-text-stagger: 0ms;
		}
	}

	/* The text for assistive tech, read once instead of segment by segment. */
	.og-text-transition-label {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.og-text-transition-layer {
		grid-area: 1 / 1;
		white-space: pre-wrap;
	}

	.og-text-transition-layer[data-phase='out'] {
		pointer-events: none;
		-webkit-user-select: none;
		user-select: none;
	}

	/* Inline blocks, so each can move and blur on its own. */
	.og-text-transition-segment {
		display: inline-block;
		white-space: pre;
	}

	/*
	 * Text motion: entering text sharpens from a 4px blur and fades in as it
	 * travels into place; leaving text does the reverse, carrying on the same
	 * way. Menu timing: 200ms ease-out-cubic in, 150ms ease-in-out out.
	 */
	.og-text-transition-layer[data-phase='in'] > .og-text-transition-segment:not([data-keep]) {
		animation: og-text-in var(--og-duration-menu-in) var(--og-ease-menu-in) both;
		animation-delay: calc(var(--og-text-index) * var(--og-text-stagger));
	}

	.og-text-transition-layer[data-phase='out'] > .og-text-transition-segment:not([data-keep]),
	.og-text-transition[data-leaving] .og-text-transition-segment {
		animation: og-text-out var(--og-duration-menu-out) var(--og-ease-menu-out) both;
		animation-delay: calc(var(--og-text-index) * var(--og-text-stagger));
	}

	/* Unchanged segments are drawn by the new version; the old one hides them. */
	.og-text-transition-layer[data-phase='out'] > .og-text-transition-segment[data-keep] {
		visibility: hidden;
	}

	.og-text-transition[data-leaving] .og-text-transition-segment[data-keep] {
		visibility: visible;
	}

	@keyframes og-text-in {
		from {
			opacity: 0;
			filter: blur(4px);
			translate: 0 var(--og-text-shift);
		}
	}

	@keyframes og-text-out {
		to {
			opacity: 0;
			filter: blur(4px);
			translate: 0 calc(-1 * var(--og-text-shift));
		}
	}
</style>
