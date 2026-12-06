<!--
@component
A number input (design/Inputs/Inputs.md: Number Inputs). It shares the text
input's **default** and **subtle** styles, left icon and focus line.

Every number input needs a `min`, a `max` and a fixed `width` in px, wide
enough for the largest reasonable value and no wider. `decimals` sets how many
decimal places it accepts (none by default). The value shows with digit
grouping ("1,234") and is checked when the input loses focus or Enter is
pressed: it's rounded to `decimals` places and kept within `min` and `max`, and
anything that isn't a number puts the last value back. Grouping separators are
only accepted where the locale puts them, so "2,50" in en-US is rejected
rather than read as 250.

Set `nudge` to show − and + controls that move the value by `step` (or by one
unit of precision, when `step` is finer than `decimals` and rounding would
otherwise leave the value where it was). The arrow
keys always nudge by `step`, Page Up and Page Down by ten steps, and Home and
End go to `min` and `max`.

Placeholders are the recommended number of digits as zeros, ending in an
ellipsis ("0,000...").

```svelte
<NumberInput bind:value={quantity} min={0} max={9999} width={100} placeholder="0,000..." aria-label="Quantity" />
<NumberInput bind:value={price} min={0} max={99999} decimals={2} step={0.5} nudge width={140} aria-label="Price" />
```
-->
<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import Icon from '../icons/Icon.svelte';
	import { getOganessonIcons } from '../icons/context.js';
	import IconButton from '../buttons/IconButton.svelte';
	import FocusRing from '../internal/FocusRing.svelte';
	import NoToolbar from '../internal/NoToolbar.svelte';
	import { squircle } from '../internal/squircle.svelte.js';
	import type { IconComponent } from '../buttons/types.js';
	import { connectFormField, joinIds } from '../forms/context.js';
	import { formatNumber, limit, nudgeValue, parseNumber, type NumberRules } from './number.js';

	interface Props extends Omit<
		HTMLInputAttributes,
		'value' | 'children' | 'type' | 'min' | 'max' | 'step' | 'width'
	> {
		value?: number | null;
		/** The smallest value allowed. Required (Inputs.md). */
		min: number;
		/** The largest value allowed. Required (Inputs.md). */
		max: number;
		/** The most decimal places allowed. Default 0: whole numbers only. */
		decimals?: number;
		/** How far the nudge controls and arrow keys move the value. Default 1. */
		step?: number;
		/** Show − and + controls that nudge the value by `step`. */
		nudge?: boolean;
		/** Fixed width in px (Inputs.md). Required. */
		width: number;
		/** Default (thin glass background) or subtle (no background). */
		appearance?: 'default' | 'subtle';
		icon?: IconComponent;
		/** The locale to format and read numbers in. Defaults to the browser's. */
		locale?: string;
		/** Accessible names of the nudge controls. */
		decreaseLabel?: string;
		increaseLabel?: string;
		/** The visible `<input>` element. */
		ref?: HTMLInputElement | null;
	}

	let {
		value = $bindable(null),
		min,
		max,
		decimals = 0,
		step = 1,
		nudge = false,
		width: fixedWidth,
		appearance = 'default',
		icon,
		locale,
		decreaseLabel = 'Decrease',
		increaseLabel = 'Increase',
		disabled = false,
		readonly,
		ref = $bindable(null),
		id,
		name,
		form,
		required,
		'aria-describedby': describedBy,
		class: className,
		oninput,
		onkeydown,
		onblur,
		...rest
	}: Props = $props();

	// Inside a <FormField>, take its id, description and required state. Number
	// inputs have a fixed width, so the label fills the rest of the row.
	const field = connectFormField('NumberInput', {
		id: () => id ?? undefined,
		icon: () => icon,
		hug: true
	});

	const icons = getOganessonIcons();
	const rules = $derived<NumberRules>({ min, max, decimals });
	const format = (n: number | null) => (n === null ? '' : formatNumber(n, decimals, locale));

	// What's in the field. It follows `value` except while someone is typing, and
	// is read back into `value` when they're done (on blur or Enter).
	let text = $state('');
	let editing = $state(false);
	$effect.pre(() => {
		const formatted = format(value);
		if (!editing) text = formatted;
	});

	/** Reads the typed text into `value`, then shows it formatted. */
	function commit() {
		editing = false;
		const parsed = parseNumber(text, locale);
		if (parsed === null) value = null;
		else if (!Number.isNaN(parsed)) value = limit(parsed, rules);
		text = format(value);
	}

	function setValue(n: number) {
		value = limit(n, rules);
		editing = false;
		text = format(value);
	}

	/** Moves the value by `steps` steps; an empty field starts from 0 (within limits). */
	function nudgeBy(steps: number) {
		if (disabled || readonly) return;
		if (editing) commit();
		if (value === null) setValue(0);
		else setValue(nudgeValue(value, steps, step, rules));
	}

	function handleKeydown(event: KeyboardEvent & { currentTarget: HTMLInputElement }) {
		onkeydown?.(event);
		if (event.defaultPrevented || disabled || readonly) return;
		const action: Record<string, () => void> = {
			ArrowUp: () => nudgeBy(1),
			ArrowDown: () => nudgeBy(-1),
			PageUp: () => nudgeBy(10),
			PageDown: () => nudgeBy(-10),
			Home: () => setValue(min),
			End: () => setValue(max),
			Enter: commit
		};
		const run = action[event.key];
		if (!run) return;
		// Enter still submits the form, with the value checked first.
		if (event.key !== 'Enter') event.preventDefault();
		run();
	}

	function handleBlur(event: FocusEvent & { currentTarget: HTMLInputElement }) {
		if (editing) commit();
		onblur?.(event);
	}

	let width = $state(0);
	let height = $state(0);

	/** Clicking the padding or icon focuses the input, like clicking a native field. */
	function focusInput(event: PointerEvent) {
		if (disabled || event.target === ref) return;
		// Leave clicks on the nudge controls to them; they keep focus where it is.
		if ((event.target as Element).closest('.og-number-input-nudge')) return;
		event.preventDefault();
		ref?.focus();
	}

	/** Nudging with the pointer leaves focus (and the focus line) where it was. */
	function keepFocus(event: PointerEvent) {
		event.preventDefault();
	}

	const atMin = $derived(value !== null && value <= min);
	const atMax = $derived(value !== null && value >= max);
</script>

<div
	class={['og-number-input', className]}
	data-appearance={appearance}
	data-disabled={disabled ? '' : undefined}
	style:width="{fixedWidth}px"
	bind:clientWidth={width}
	bind:clientHeight={height}
>
	<!-- Pointer-only convenience: forwards clicks on the padding to the input, which
	     keyboard users reach directly. -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="og-number-input-field og-surface"
		data-icon={icon ? '' : undefined}
		data-nudge={nudge ? '' : undefined}
		data-disabled={disabled ? '' : undefined}
		onpointerdown={focusInput}
		{@attach squircle()}
	>
		{#if icon}<Icon {icon} class="og-number-input-icon" />{/if}
		<input
			bind:this={ref}
			bind:value={text}
			type="text"
			role="spinbutton"
			inputmode={decimals > 0 ? 'decimal' : 'numeric'}
			autocomplete="off"
			{disabled}
			{readonly}
			id={field?.inputId ?? id}
			required={required ?? (field?.required || undefined)}
			aria-describedby={joinIds(field?.descriptionId, describedBy)}
			aria-valuemin={min}
			aria-valuemax={max}
			aria-valuenow={value ?? undefined}
			aria-valuetext={text || undefined}
			class="og-label"
			{...rest}
			oninput={(event) => {
				editing = true;
				oninput?.(event);
			}}
			onkeydown={handleKeydown}
			onblur={handleBlur}
		/>
		{#if nudge}
			<!-- The arrow keys nudge from the keyboard, so these are pointer-only, like
			     a native number input's steppers. -->
			<NoToolbar>
				<span class="og-number-input-nudge" onpointerdown={keepFocus} role="presentation">
					<IconButton
						icon={icons.minus}
						label={decreaseLabel}
						size="small"
						tooltip={false}
						tabindex={-1}
						disabled={disabled || readonly || atMin}
						onclick={() => nudgeBy(-1)}
					/>
					<span class="og-number-input-separator" aria-hidden="true"></span>
					<IconButton
						icon={icons.plus}
						label={increaseLabel}
						size="small"
						tooltip={false}
						tabindex={-1}
						disabled={disabled || readonly || atMax}
						onclick={() => nudgeBy(1)}
					/>
				</span>
			</NoToolbar>
		{/if}
	</div>
	<FocusRing {width} {height} radius={8} />
	{#if name}
		<!-- Forms get the plain number, not the grouped text in the field. -->
		<input type="hidden" {name} {form} value={value ?? ''} />
	{/if}
</div>

<style>
	.og-number-input {
		position: relative;
		display: flex;
		flex: none;
		max-width: 100%;
	}

	.og-number-input:focus-within > :global(.og-focus-ring) {
		opacity: 1;
		transition-duration: 0s;
	}

	/* Inputs-Number Input.sketchframe: the text input's field, with the nudge
	   controls 3px in from the right. */
	.og-number-input-field {
		box-sizing: border-box;
		display: flex;
		flex: 1;
		align-items: center;
		gap: 6px;
		min-width: 0;
		height: 30px;
		padding: 6px 10px;
		color: var(--og-color-dark);
		cursor: text;
		--og-icon-size: 16px;
		/* No press layer: clicking into a field focuses it (Inputs.md). */
		--og-surface-press: transparent;
	}

	/* Standard input states (Inputs.md): the default style doesn't change on
	   hover; the subtle style takes thin glass while hovered or focused. */
	.og-number-input[data-appearance='default'] > .og-number-input-field {
		--og-surface-bg: var(--og-color-dark-thin-glass);
		--og-surface-hover: transparent;
	}

	.og-number-input[data-appearance='subtle'] > .og-number-input-field {
		--og-surface-hover: var(--og-color-dark-thin-glass);
	}

	.og-number-input[data-appearance='subtle']:focus-within > .og-number-input-field {
		--og-surface-bg: var(--og-color-dark-thin-glass);
	}

	.og-number-input-field[data-icon] {
		padding-left: 8px;
	}

	.og-number-input-field[data-nudge] {
		padding-top: 3px;
		padding-right: 3px;
		padding-bottom: 3px;
	}

	.og-number-input-field[data-disabled] {
		color: var(--og-color-dark-secondary);
		cursor: default;
	}

	.og-number-input-field > :global(.og-number-input-icon) {
		color: var(--og-color-dark-secondary);
	}

	.og-number-input:focus-within :global(.og-number-input-icon) {
		color: var(--og-color-dark);
	}

	input:not([type='hidden']) {
		flex: 1;
		min-width: 0;
		height: 18px;
		margin: 0;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font-family: var(--og-font-sans);
		outline: none;
		appearance: none;
	}

	input::placeholder {
		color: var(--og-color-dark-secondary);
		opacity: 1;
	}

	input:disabled {
		color: inherit;
		-webkit-text-fill-color: currentColor;
	}

	/* Two 24px small icon buttons either side of a 12px divider, 1px apart. They
	   have no background of their own, so don't let them inherit the field's. */
	.og-number-input-nudge {
		display: flex;
		flex: none;
		align-items: center;
		gap: 1px;
		cursor: default;
		--og-surface-bg: transparent;
	}

	.og-number-input-separator {
		width: 1px;
		height: 12px;
		background-color: var(--og-color-dark-thick-glass);
	}
</style>
