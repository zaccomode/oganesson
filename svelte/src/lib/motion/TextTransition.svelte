<!--
@component
Text that animates when it changes (design/Core/Animations.md: Text Motion).
The old text blurs, fades and lifts away while the new text sharpens and fades
in from below, timed by the `--og-*-text-*` tokens. Set `by` to animate word
by word (the default) or character by character; each word or character
follows the one before it by a short stagger. Words or characters at the start
that haven't changed stay still, so a counter only animates the digits that
change; in end-aligned text (`text-align: end`, or `right` in left-to-right
text) it's the ones at the end instead, and the stagger runs from the end.
The width moves smoothly from the old text's to the new one's, so text beside
it glides rather than jumps. `direction="down"` reverses the travel.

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
	import { tick } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import {
		isSpace,
		sharedPrefix,
		sharedSuffix,
		splitText,
		type TextTransitionUnit
	} from './text-transition.js';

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
	 * changed); older ones are `out` until their exit finishes. `keep` segments
	 * are shared with the version that replaced or preceded it, and don't
	 * animate: leading ones when `from` is `start`, trailing ones when it's `end`
	 * (end-aligned text, where the end is what stays in place).
	 */
	interface Layer {
		id: number;
		segments: string[];
		keep: number;
		from: Align;
		phase: 'still' | 'in' | 'out';
	}

	type Align = 'start' | 'end';

	let nextId = 0;
	// Only the initial values are wanted here: later changes go through the effect below.
	// svelte-ignore state_referenced_locally
	let layers = $state<Layer[]>([
		{
			id: nextId++,
			segments: splitText(text, by),
			keep: 0,
			from: 'start',
			phase: animateIn ? 'in' : 'still'
		}
	]);

	// svelte-ignore state_referenced_locally
	let shown = { text, by };

	let root: HTMLSpanElement | undefined = $state();
	/** The running width change, held at its end until only the new version is left. */
	let resizing: Animation | undefined;

	$effect.pre(() => {
		if (text === shown.text && by === shown.by) return;
		const segments = splitText(text, by);
		const current = layers.at(-1)!;
		const sameText = text === shown.text;
		shown = { text, by };
		// Switching between words and characters re-splits the same text: no animation.
		if (sameText) {
			release();
			layers = [{ ...current, segments, keep: 0, phase: 'still' }];
			return;
		}
		const align = root ? alignOf(root) : 'start';
		const from: Align = align === 'end' ? 'end' : 'start';
		const keep = (from === 'end' ? sharedSuffix : sharedPrefix)(current.segments, segments);
		const startWidth = root && pin(root, align);
		layers = [
			...layers.slice(0, -1),
			{
				...current,
				keep: current.from === from ? Math.max(current.keep, keep) : keep,
				from,
				phase: 'out'
			},
			{ id: nextId++, segments, keep, from, phase: 'in' }
		];
		if (root && startWidth !== undefined) {
			const node = root;
			void tick().then(() => resize(node, startWidth));
		}
	});

	/** How the text is aligned on its line, from its inherited `text-align` and `direction`. */
	function alignOf(node: HTMLElement): Align | 'center' {
		const { textAlign, direction } = getComputedStyle(node);
		if (textAlign.endsWith('center')) return 'center';
		if (textAlign === 'end') return 'end';
		return textAlign.endsWith(direction === 'rtl' ? 'left' : 'right') ? 'end' : 'start';
	}

	/** Layer elements, oldest first. */
	const layerNodes = (node: HTMLElement) => [
		...node.querySelectorAll<HTMLElement>(':scope > .og-text-transition-layer')
	];

	/**
	 * Before a change: holds every version at its current width, so none reflows
	 * while the width changes, lines them up on the edge that stays in place,
	 * and returns the width to start from.
	 */
	function pin(node: HTMLElement, align: Align | 'center'): number {
		const width = parseFloat(getComputedStyle(node).width);
		node.dataset.align = align;
		for (const layer of layerNodes(node)) layer.style.width = getComputedStyle(layer).width;
		return width;
	}

	/** After a change: moves the width from where it was to the new version's. */
	function resize(node: HTMLElement, startWidth: number) {
		resizing?.cancel();
		const incoming = layerNodes(node).at(-1);
		if (!incoming) return;
		// Not pinned yet, and lined up rather than stretched, so this is its own width.
		const endWidth = getComputedStyle(incoming).width;
		incoming.style.width = endWidth;
		const style = getComputedStyle(node);
		resizing = node.animate([{ width: `${startWidth}px` }, { width: endWidth }], {
			duration: toMs(style.getPropertyValue('--og-duration-text-in')),
			easing: style.getPropertyValue('--og-ease-text-in').trim() || 'ease-out',
			fill: 'forwards'
		});
	}

	/** Lets the text size itself again. */
	function release() {
		resizing?.cancel();
		resizing = undefined;
		if (!root) return;
		delete root.dataset.align;
		for (const layer of layerNodes(root)) layer.style.width = '';
	}

	/** Once only the new version is left and the width has arrived, release it. */
	$effect(() => {
		if (layers.length !== 1 || layers[0].phase !== 'still' || !resizing) return;
		const animation = resizing;
		void animation.finished
			.catch(() => {})
			.then(() => {
				if (resizing === animation) release();
			});
	});

	function toMs(time: string): number {
		const match = /^\s*(-?[\d.]+)(m?s)\s*$/.exec(time);
		if (!match) return 0;
		return Number(match[1]) * (match[2] === 's' ? 1000 : 1);
	}

	/** Calls `done` once every animation inside the node has finished, unless the node goes first. */
	function afterAnimations(done: () => void) {
		return (node: HTMLElement) => {
			let live = true;
			const finished = node.getAnimations({ subtree: true }).map((a) => a.finished);
			void Promise.all(finished)
				.catch(() => {})
				.then(() => {
					if (live) done();
				});
			return () => {
				live = false;
			};
		};
	}

	/** Removes an old version once it has left. */
	const remove = (id: number) =>
		afterAnimations(() => (layers = layers.filter((layer) => layer.id !== id)));

	/**
	 * Settles the new version once it has arrived, taking its animations off.
	 * WebKit can keep drawing a finished blur, so nothing is left holding a filter.
	 */
	const settle = (id: number) =>
		afterAnimations(
			() =>
				(layers = layers.map((layer) =>
					layer.id === id && layer.phase === 'in' ? { ...layer, phase: 'still' } : layer
				))
		);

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

	/** Whether a segment is shared with the neighbouring version, so stays still. */
	function kept(layer: Layer, i: number): boolean {
		return layer.from === 'end' ? i >= layer.segments.length - layer.keep : i < layer.keep;
	}

	/**
	 * Each animated segment's place in the stagger, counting from the first that
	 * changes: from the start, or from the end in end-aligned text.
	 */
	function staggerIndex(layer: Layer, i: number): number {
		let n = 0;
		if (layer.from === 'end') {
			const last = layer.segments.length - layer.keep;
			for (let j = i + 1; j < last; j++) if (!isSpace(layer.segments[j])) n++;
		} else {
			for (let j = layer.keep; j < i; j++) if (!isSpace(layer.segments[j])) n++;
		}
		return n;
	}
</script>

<span
	bind:this={root}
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
			{@attach layer.phase === 'out'
				? remove(layer.id)
				: layer.phase === 'in'
					? settle(layer.id)
					: undefined}
		>
			{#each layer.segments as segment, i (i)}
				{#if isSpace(segment)}{segment}{:else}<span
						class="og-text-transition-segment"
						data-keep={kept(layer, i) ? '' : undefined}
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
	 * leave from exactly where it was while the new one arrives. During a change
	 * the container's width moves from the old version's to the new one's (set
	 * by script), each version is held at its own width, and they line up on
	 * the edge that stays in place (data-align), so the wider one overflows on
	 * the other side.
	 */
	.og-text-transition {
		display: inline-grid;
		max-width: 100%;
		vertical-align: bottom;
		/* How far text travels (new text comes from below when it rises up). */
		--og-text-shift: var(--og-shift-text);
		/* The delay between one segment and the next. */
		--og-text-stagger: var(--og-stagger-text-word);
	}

	.og-text-transition[data-by='character'] {
		--og-text-stagger: var(--og-stagger-text-character);
	}

	.og-text-transition[data-direction='down'] {
		--og-text-shift: calc(-1 * var(--og-shift-text));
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

	/* The one column is exactly the container's width, so versions line up on its edges. */
	.og-text-transition[data-align] {
		grid-template-columns: minmax(0, 1fr);
	}

	.og-text-transition[data-align='start'] > .og-text-transition-layer {
		justify-self: start;
	}

	.og-text-transition[data-align='end'] > .og-text-transition-layer {
		justify-self: end;
	}

	.og-text-transition[data-align='center'] > .og-text-transition-layer {
		justify-self: center;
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
		animation-delay: calc(var(--og-text-index) * var(--og-text-stagger));
	}

	/*
	 * Entering text sharpens from a 4px blur and fades in as it travels into
	 * place; leaving text does the reverse, carrying on the same way. Entering
	 * holds its start through the stagger delay; leaving holds its end until the
	 * version is removed.
	 */
	.og-text-transition-layer[data-phase='in'] > .og-text-transition-segment:not([data-keep]) {
		animation-name: og-text-in;
		animation-duration: var(--og-duration-text-in);
		animation-timing-function: var(--og-ease-text-in);
		animation-fill-mode: backwards;
	}

	.og-text-transition-layer[data-phase='out'] > .og-text-transition-segment:not([data-keep]),
	.og-text-transition[data-leaving] .og-text-transition-layer > .og-text-transition-segment {
		animation-name: og-text-out;
		animation-duration: var(--og-duration-text-out);
		animation-timing-function: var(--og-ease-text-out);
		animation-fill-mode: forwards;
	}

	/* Unchanged segments are drawn by the new version; the old one hides them. */
	.og-text-transition-layer[data-phase='out'] > .og-text-transition-segment[data-keep] {
		visibility: hidden;
	}

	.og-text-transition[data-leaving]
		.og-text-transition-layer[data-phase='out']
		> .og-text-transition-segment[data-keep] {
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
