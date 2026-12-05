<!--
@component
A segmented control (design/Inputs/Inputs.md: Segmented Controls): a row of two
to five segments for choosing exactly one option, built on Bits UI's radio
group.

Keep each label to a word or two (under about 20 characters) and give the
control room to show every label without wrapping. Segments share the width
equally, sized to the longest label; give the control a width (through `class`
or `style`) to stretch it.

The arrow keys move between segments and select as they go, like radio buttons.

```svelte
<SegmentedControl
	bind:value={view}
	items={[
		{ value: 'day', label: 'Day' },
		{ value: 'week', label: 'Week' },
		{ value: 'month', label: 'Month' }
	]}
	aria-label="View"
/>
```
-->
<script lang="ts">
	import { DEV } from 'esm-env';
	import { RadioGroup } from 'bits-ui';
	import FocusRing from '../internal/FocusRing.svelte';
	import { connectFormField, joinIds } from '../forms/context.js';
	import type { SegmentedControlOption } from './segmented.js';

	type Props = Omit<RadioGroup.RootProps, 'child' | 'children' | 'orientation' | 'style'> & {
		/** Styles for the control, e.g. a width to stretch it to. */
		style?: string;
		/** The options, two to five of them (Inputs.md). */
		items: SegmentedControlOption[];
	};

	let {
		value = $bindable(''),
		ref = $bindable(null),
		items,
		disabled = false,
		id,
		required,
		'aria-describedby': describedBy,
		'aria-labelledby': labelledBy,
		class: className,
		style,
		...rest
	}: Props = $props();

	// Inside a <FormField>: a hugging input, named by the field's label (a
	// `<label for>` can't name a radio group).
	const field = connectFormField('SegmentedControl', { id: () => id ?? undefined, hug: true });

	if (DEV) {
		$effect(() => {
			if (items.length < 2 || items.length > 5) {
				console.warn(
					'[oganesson] A <SegmentedControl> should have two to five options (Inputs.md).'
				);
			}
		});
	}

	const selectedIndex = $derived(items.findIndex((item) => item.value === value));

	let width = $state(0);
	let height = $state(0);
</script>

<span
	class={['og-segmented-control', className]}
	{style}
	data-disabled={disabled ? '' : undefined}
	bind:clientWidth={width}
	bind:clientHeight={height}
>
	<RadioGroup.Root
		bind:value
		bind:ref
		orientation="horizontal"
		{disabled}
		id={field?.inputId ?? id}
		required={required ?? (field?.required || undefined)}
		aria-labelledby={labelledBy ?? field?.labelId}
		aria-describedby={joinIds(field?.descriptionId, describedBy)}
		{...rest}
		class="og-segmented-control-track"
		style="--og-segment-count: {items.length}; --og-segment-index: {selectedIndex};"
	>
		{#each items as item (item.value)}
			<RadioGroup.Item
				value={item.value}
				disabled={item.disabled}
				class="og-segmented-control-option og-surface"
			>
				<span class="og-label">{item.label}</span>
			</RadioGroup.Item>
		{/each}
		<!--
			The selected segment: a dark copy of the segments with white labels,
			clipped to the selected one. Moving the clip slides the pill and swaps the
			label colours together, so a label is white exactly where the pill covers
			it, part-way through the slide too.
		-->
		{#if selectedIndex >= 0}
			<span class="og-segmented-control-selection" aria-hidden="true">
				{#each items as item (item.value)}
					<span class="og-label">{item.label}</span>
				{/each}
			</span>
		{/if}
	</RadioGroup.Root>
	<FocusRing {width} {height} radius={17} />
</span>

<style>
	.og-segmented-control {
		position: relative;
		display: inline-flex;
		max-width: 100%;
		vertical-align: middle;
		/* Labels aren't selectable text, as on buttons. */
		-webkit-user-select: none;
		user-select: none;
	}

	.og-segmented-control[data-disabled] {
		opacity: 0.5;
	}

	/* Like a button, focus shows for the keyboard only (Focus & State.md). It
	   rings the whole control: the focused segment is the selected one. */
	.og-segmented-control:has(:global(.og-segmented-control-option:focus-visible))
		> :global(.og-focus-ring) {
		opacity: 1;
		transition-duration: 0s;
	}

	/*
	 * Inputs-Segmented Control.sketchframe: a 34px pill of thin glass with 2px
	 * padding, holding 30px pill segments of equal width. No squircle: on a pill
	 * smoothing has no room, as on the switch.
	 */
	.og-segmented-control :global(.og-segmented-control-track) {
		position: relative;
		box-sizing: border-box;
		display: grid;
		flex: 1;
		grid-auto-columns: minmax(0, 1fr);
		grid-auto-flow: column;
		min-width: 0;
		height: 34px;
		padding: 2px;
		border-radius: 17px;
		background-color: var(--og-color-dark-thin-glass);
	}

	/* Segments: a 14px label with 12px either side (Inputs-Segmented Control
	   Option.sketchframe). Hover adds thin glass; there's no press layer, as the
	   sliding pill already answers a press. */
	.og-segmented-control :global(.og-segmented-control-option) {
		appearance: none;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: center;
		min-width: 0;
		height: 30px;
		margin: 0;
		padding: 6px 12px;
		border: 0;
		border-radius: 15px;
		font: inherit;
		font-family: var(--og-font-sans);
		color: var(--og-color-dark);
		white-space: nowrap;
		cursor: pointer;
		outline: none;
		-webkit-tap-highlight-color: transparent;
		--og-surface-press: transparent;
	}

	/*
	 * Laid over the segments with the same grid, so its labels sit exactly on
	 * theirs, and clipped to the selected column. The clip moves with movement
	 * timing, like the switch's thumb.
	 */
	.og-segmented-control :global(.og-segmented-control-selection) {
		position: absolute;
		inset: 2px;
		display: grid;
		grid-auto-columns: minmax(0, 1fr);
		grid-auto-flow: column;
		background-color: var(--og-color-dark);
		color: var(--og-color-white);
		pointer-events: none;
		clip-path: inset(
			0
				calc(
					100% * (var(--og-segment-count) - var(--og-segment-index) - 1) / var(--og-segment-count)
				)
				0 calc(100% * var(--og-segment-index) / var(--og-segment-count)) round 15px
		);
		/* Its own curve, an ease-out-cubic, rather than the shared movement curve. */
		transition: clip-path var(--og-duration-movement) cubic-bezier(0.215, 0.61, 0.355, 1);
	}

	.og-segmented-control :global(.og-segmented-control-selection > span) {
		box-sizing: border-box;
		min-width: 0;
		padding: 6px 12px;
		overflow: hidden;
		text-align: center;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.og-segmented-control :global(.og-segmented-control-option > span) {
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* The selected segment (drawn by the selection layer above) has no hover of
	   its own, since choosing it again does nothing. */
	.og-segmented-control :global(.og-segmented-control-option[data-state='checked']) {
		cursor: default;
		--og-surface-hover: transparent;
	}

	.og-segmented-control :global(.og-segmented-control-option:disabled) {
		color: var(--og-color-dark-secondary);
		cursor: default;
	}
</style>
