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
		<!-- The selected segment's dark pill, which slides between segments. -->
		{#if selectedIndex >= 0}
			<span class="og-segmented-control-indicator" aria-hidden="true"></span>
		{/if}
		{#each items as item (item.value)}
			<RadioGroup.Item
				value={item.value}
				disabled={item.disabled}
				class="og-segmented-control-option og-surface"
			>
				<span class="og-label">{item.label}</span>
			</RadioGroup.Item>
		{/each}
	</RadioGroup.Root>
	<FocusRing {width} {height} radius={15} />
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
	 * Inputs-Segmented Control.sketchframe: a 30px pill of thin glass with 2px
	 * padding, holding 26px pill segments of equal width. No squircle: on a pill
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
		height: 30px;
		padding: 2px;
		border-radius: 15px;
		background-color: var(--og-color-dark-thin-glass);
	}

	/* Sits behind the segments and slides to the selected one with movement
	   timing, like the switch's thumb. */
	.og-segmented-control :global(.og-segmented-control-indicator) {
		position: absolute;
		top: 2px;
		left: 2px;
		width: calc((100% - 4px) / var(--og-segment-count));
		height: 26px;
		border-radius: 13px;
		background-color: var(--og-color-dark);
		pointer-events: none;
		translate: calc(100% * var(--og-segment-index)) 0;
		transition: translate var(--og-duration-movement) var(--og-ease-movement);
	}

	/* Segments: a 14px label with 8px either side (Inputs-Segmented Control
	   Option.sketchframe). Hover adds thin glass and press thick glass, as on a
	   subtle button. */
	.og-segmented-control :global(.og-segmented-control-option) {
		appearance: none;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: center;
		min-width: 0;
		height: 26px;
		margin: 0;
		padding: 4px 8px;
		border: 0;
		border-radius: 13px;
		font: inherit;
		font-family: var(--og-font-sans);
		color: var(--og-color-dark);
		white-space: nowrap;
		cursor: pointer;
		outline: none;
		-webkit-tap-highlight-color: transparent;
		transition: color var(--og-duration-movement) var(--og-ease-movement);
	}

	.og-segmented-control :global(.og-segmented-control-option > span) {
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* The selected segment: white on the dark pill, with no hover or press of
	   its own, since choosing it again does nothing. */
	.og-segmented-control :global(.og-segmented-control-option[data-state='checked']) {
		color: var(--og-color-white);
		cursor: default;
		--og-surface-hover: transparent;
		--og-surface-press: transparent;
	}

	.og-segmented-control :global(.og-segmented-control-option:disabled) {
		color: var(--og-color-dark-secondary);
		cursor: default;
	}
</style>
