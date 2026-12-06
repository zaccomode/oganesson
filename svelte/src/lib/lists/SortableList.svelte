<!--
@component
A list people can reorder by dragging a row's handle, or from the keyboard with
the handle focused (Up and Down move the row).

```svelte
<FormGroup title="Method">
	<SortableList bind:items={steps} label={(step, i) => `Move step ${i + 1}`}>
		{#snippet row(step, i, handle)}
			<SortableHandle {...handle} />
			<Text>{step.text}</Text>
		{/snippet}
	</SortableList>
</FormGroup>
```

Each item needs a unique, stable `key`. The `row` snippet gets the item, its
index and `handle`: the props to spread on the row's drag handle, usually a
`<SortableHandle>`. `label` names the handle for assistive tech.

While dragged, a row lifts onto Background 2 (acrylic) with the elevated shadow
and follows the pointer; the other rows slide out of its way, and on release it
settles into its slot. Rows are separated as a `<FormGroup>`'s items are, and
inside one the group lets the lifted row rise past its edges. All the motion
uses the `--og-*-movement` tokens, so reduced motion turns it off.
-->
<script lang="ts" generics="T extends { key: string }">
	import { onDestroy, tick, type Snippet } from 'svelte';
	import { flip } from 'svelte/animate';
	import type { HTMLOlAttributes } from 'svelte/elements';
	import { getFormGroupContext } from '../forms/context.js';
	import { parseEasing } from '../motion/bezier.js';
	import { readDuration } from '../motion/reveal.js';
	import { dropIndex, moveItem, type SortableHandleProps } from './sortable.js';

	interface Props extends Omit<HTMLOlAttributes, 'children'> {
		/** The rows, in order. Each needs a unique, stable `key`. */
		items: T[];
		/** Names a row's handle for assistive tech, such as "Move step 2". */
		label: (item: T, index: number) => string;
		/** A row's content. Spread `handle` on its drag handle. */
		row: Snippet<[item: T, index: number, handle: SortableHandleProps]>;
		/** Called after a row moves, with its old and new index. */
		onreorder?: (from: number, to: number) => void;
	}

	let { items = $bindable(), label, row, onreorder, class: className, ...rest }: Props = $props();

	const group = getFormGroupContext();

	let list = $state<HTMLOListElement>();
	/** The row being dragged, and the one settling back after a drop. */
	let dragging = $state<string | null>(null);
	let settling = $state<string | null>(null);
	/** How far the dragged row sits from its slot, following the pointer. */
	let offset = $state(0);
	/** Read out after a keyboard move. */
	let announcement = $state('');

	let settleTimer: ReturnType<typeof setTimeout> | undefined;
	/** Ends the drag in progress, if any. */
	let endDrag: (() => void) | undefined;
	/** Gives the group its clip back, while a row is lifted inside one. */
	let releaseClip: (() => void) | undefined;

	onDestroy(() => {
		endDrag?.();
		clearTimeout(settleTimer);
		releaseClip?.();
	});

	/** The movement tokens as computed on the list (0ms with reduced motion). */
	function movement() {
		const style = list ? getComputedStyle(list) : null;
		return {
			duration: readDuration(style?.getPropertyValue('--og-duration-movement') ?? ''),
			easing: parseEasing(style?.getPropertyValue('--og-ease-movement') ?? '')
		};
	}

	function move(from: number, to: number): boolean {
		const next = moveItem(items, from, to);
		if (!next) return false;
		items = next;
		onreorder?.(from, to);
		return true;
	}

	function lift() {
		if (!releaseClip) releaseClip = group?.liftClip();
	}

	function lower() {
		releaseClip?.();
		releaseClip = undefined;
	}

	const indexOf = (key: string) => items.findIndex((i) => i.key === key);

	function handleFor(item: T, index: number): SortableHandleProps {
		return {
			'aria-label': label(item, index),
			'aria-keyshortcuts': 'ArrowUp ArrowDown',
			onkeydown(event) {
				if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
				if (dragging) return;
				event.preventDefault();
				const at = indexOf(item.key);
				const to = at + (event.key === 'ArrowUp' ? -1 : 1);
				if (!move(at, to)) return;
				// Cleared first, so a message that repeats the last one (two rows each
				// moved to position 2) still changes the live region and is read out.
				const message = `Moved to position ${to + 1} of ${items.length}`;
				announcement = '';
				// Moving the row in the DOM blurs its handle; keep focus on it.
				const handle = event.currentTarget as HTMLElement;
				void tick().then(() => {
					announcement = message;
					handle.focus();
				});
			},
			onpointerdown(event) {
				if (event.button !== 0 || !event.isPrimary || dragging || !list) return;
				const handle = event.currentTarget as HTMLElement;
				const rowElement = handle.closest<HTMLElement>('.og-sortable > li');
				if (!rowElement) return;
				// No text selection or focus shift as the drag starts.
				event.preventDefault();
				clearTimeout(settleTimer);
				settling = null;
				dragging = item.key;
				offset = 0;
				lift();

				// Where in the row the pointer took hold, so the row stays under it.
				const grab = event.clientY - list.getBoundingClientRect().top - rowElement.offsetTop;
				const root = document.documentElement;
				root.classList.add('og-sortable-dragging');

				const follow = (clientY: number) => {
					if (!list) return;
					offset = clientY - list.getBoundingClientRect().top - grab - rowElement.offsetTop;
				};

				let pending = false;
				const onmove = (ev: PointerEvent) => void reorderTo(ev);
				const reorderTo = async (ev: PointerEvent) => {
					if (!list || !dragging || ev.pointerId !== event.pointerId) return;
					// Layout positions (offsetTop) ignore the slide animations, so rows
					// that are still moving don't flicker the order.
					if (!pending) {
						const rows = [...list.children].map((r) => {
							const el = r as HTMLElement;
							return { top: el.offsetTop, height: el.offsetHeight };
						});
						const from = indexOf(dragging);
						const to = dropIndex(rows, from, ev.clientY - list.getBoundingClientRect().top);
						if (move(from, to)) {
							pending = true;
							await tick();
							pending = false;
						}
					}
					follow(ev.clientY);
				};

				const onup = (ev: PointerEvent) => {
					if (ev.pointerId === event.pointerId) end();
				};

				const end = () => {
					root.classList.remove('og-sortable-dragging');
					window.removeEventListener('pointermove', onmove);
					window.removeEventListener('pointerup', onup);
					window.removeEventListener('pointercancel', onup);
					endDrag = undefined;
					settling = dragging;
					dragging = null;
					offset = 0;
					settleTimer = setTimeout(() => {
						settling = null;
						lower();
					}, movement().duration);
				};
				endDrag = end;

				// On the window, not the handle with pointer capture: moving the row in
				// the DOM drops the capture, and the release would be lost, leaving the
				// row stuck lifted.
				window.addEventListener('pointermove', onmove);
				window.addEventListener('pointerup', onup);
				window.addEventListener('pointercancel', onup);
			}
		};
	}

	function reorder(node: Element, fromTo: { from: DOMRect; to: DOMRect }, key: string) {
		const { duration, easing } = movement();
		// The dragged row follows the pointer directly; only the others slide.
		return flip(node, fromTo, { duration: dragging === key ? 0 : duration, easing });
	}
</script>

<ol {...rest} class={['og-sortable', className]} bind:this={list}>
	{#each items as item, i (item.key)}
		<li
			data-dragging={dragging === item.key ? '' : undefined}
			data-lifted={dragging === item.key || settling === item.key ? '' : undefined}
			style:translate={dragging === item.key ? `0 ${offset}px` : undefined}
			animate:reorder={item.key}
		>
			{@render row(item, i, handleFor(item, i))}
		</li>
	{/each}
</ol>
<p class="og-sortable-status" role="status">{announcement}</p>

<style>
	.og-sortable {
		/* Rows' offsetTop is measured from here. */
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* Each row reaches 8px past its content (a negative margin and matching
	   padding), so a lifted row's surface surrounds it without moving anything
	   at rest. */
	.og-sortable > li {
		position: relative;
		display: flex;
		align-items: center;
		gap: 8px;
		margin: -8px;
		padding: 8px;
		border-radius: 12px;
		background-color: transparent;
		box-shadow: none;
		transition:
			translate var(--og-duration-movement) var(--og-ease-movement),
			scale var(--og-duration-movement) var(--og-ease-movement),
			background-color var(--og-duration-movement) var(--og-ease-movement),
			box-shadow var(--og-duration-movement) var(--og-ease-movement),
			-webkit-backdrop-filter var(--og-duration-movement) var(--og-ease-movement),
			backdrop-filter var(--og-duration-movement) var(--og-ease-movement);
	}

	/* The negative margins overlap neighbours; this restores the 8px between one
	   row's content and the separator. */
	.og-sortable > li + li {
		margin-top: 0;
	}

	/* Rows are separated as a FormGroup's items are: a Dark Thick Glass line 8px
	   from each. Drawn inset, not as a border, because the rows are widened. */
	.og-sortable > li + li::before {
		content: '';
		position: absolute;
		top: 0;
		left: 8px;
		right: 8px;
		border-top: 1px solid var(--og-color-dark-thick-glass);
		transition: opacity var(--og-duration-movement) var(--og-ease-movement);
	}

	/* Lifted while dragged, and while it settles back after the drop. */
	.og-sortable > li[data-lifted] {
		z-index: 1;
		-webkit-backdrop-filter: blur(0px);
		backdrop-filter: blur(0px);
	}

	.og-sortable > li[data-lifted]::before,
	.og-sortable > li[data-lifted] + li::before {
		opacity: 0;
	}

	/* The surface itself only while dragged, so it fades as the row settles. It
	   sits on the row, not on a pseudo-element behind it, or WebKit has nothing
	   to blur. */
	.og-sortable > li[data-dragging] {
		scale: 1.02;
		background-color: var(--og-bg-acrylic);
		box-shadow: var(--og-shadow-elevated);
		-webkit-backdrop-filter: blur(var(--og-blur-menu));
		backdrop-filter: blur(var(--og-blur-menu));
		/* Follows the pointer directly; only the drop settles with a transition. */
		transition:
			scale var(--og-duration-movement) var(--og-ease-movement),
			background-color var(--og-duration-movement) var(--og-ease-movement),
			box-shadow var(--og-duration-movement) var(--og-ease-movement);
	}

	.og-sortable-status {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
		border: 0;
	}

	:global(html.og-sortable-dragging),
	:global(html.og-sortable-dragging *) {
		cursor: grabbing !important;
		-webkit-user-select: none !important;
		user-select: none !important;
	}
</style>
