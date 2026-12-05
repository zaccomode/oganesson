<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, waitFor } from 'storybook/test';
	import { Hash, Percent } from '@lucide/svelte';
	import { Form, FormField, FormGroup, NumberInput, Text } from '#lib';
	import { colors } from '#lib/tokens.js';
	import { sameColor } from '../color.js';

	const { Story } = defineMeta({
		title: 'Inputs/NumberInput',
		component: NumberInput,
		tags: ['autodocs'],
		argTypes: {
			appearance: { control: 'inline-radio', options: ['default', 'subtle'] }
		},
		parameters: {
			docs: {
				description: {
					component:
						'Collects a number (Inputs.md). Shares the text input’s **default** and **subtle** styles, left icon and focus line. Every number input needs a `min`, a `max` and a fixed `width`; `decimals` sets the precision (whole numbers by default). The value shows with digit grouping and is rounded and kept within its limits when the input loses focus or Enter is pressed. `nudge` adds − and + controls that move it by `step`; the arrow keys always do. Placeholders are zeros ending in an ellipsis.'
				}
			}
		}
	});

	const typing = $state<{ value: number | null }>({ value: null });
	const nudging = $state<{ value: number | null }>({ value: 8 });
	const keys = $state<{ value: number | null }>({ value: 50 });
	const decimal = $state<{ value: number | null }>({ value: null });
	const fine = $state<{ value: number | null }>({ value: 1 });

	const ringOpacity = (root: Element) =>
		getComputedStyle(root.querySelector('.og-focus-ring')!).opacity;
</script>

<Story
	name="Playground"
	args={{
		appearance: 'default',
		min: 0,
		max: 9999,
		decimals: 0,
		step: 1,
		nudge: true,
		width: 140,
		placeholder: '0,000...'
	}}
>
	{#snippet template(args)}
		<NumberInput {...args} icon={Hash} aria-label="Playground" />
	{/snippet}
</Story>

<Story
	name="Styles"
	asChild
	play={async ({ canvasElement }) => {
		const root = (c: string) =>
			canvasElement.querySelector<HTMLElement>(`[data-case="${c}"] .og-number-input`)!;
		const field = (c: string) => root(c).querySelector<HTMLElement>('.og-number-input-field')!;

		// Inputs-Number Input.sketchframe: 30px tall, at the width it's given.
		await expect(root('default-icon').getBoundingClientRect()).toMatchObject({
			width: 120,
			height: 30
		});
		await expect(root('default-icon-nudge').getBoundingClientRect().width).toBe(160);
		await expect(getComputedStyle(field('default')).padding).toBe('6px 10px');
		await expect(getComputedStyle(field('default-icon')).paddingLeft).toBe('8px');
		await expect(getComputedStyle(field('default-icon-nudge')).padding).toBe('3px 3px 3px 8px');
		await expect(
			sameColor(getComputedStyle(field('default')).backgroundColor, colors['dark-thin-glass'])
		).toBe(true);
		await expect(getComputedStyle(field('subtle')).backgroundColor).toBe('rgba(0, 0, 0, 0)');

		// A 16px icon, with the text 30px in.
		const icon = field('default-icon').querySelector<HTMLElement>('.og-icon')!;
		const input = field('default-icon').querySelector('input')!;
		const left = field('default-icon').getBoundingClientRect().left;
		await expect(icon.getBoundingClientRect().width).toBe(16);
		await expect(input.getBoundingClientRect().left - left).toBe(30);
		await expect(
			sameColor(getComputedStyle(input, '::placeholder').color, colors['dark-secondary'])
		).toBe(true);

		// Nudge controls: two 24px small icon buttons around a 12px divider, 3px
		// from the right edge.
		const nudge = field('default-icon-nudge');
		const buttons = [...nudge.querySelectorAll<HTMLElement>('.og-button')];
		await expect(buttons.map((b) => b.getBoundingClientRect().width)).toEqual([24, 24]);
		await expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual([
			'Decrease',
			'Increase'
		]);
		await expect(
			nudge.getBoundingClientRect().right - buttons[1].getBoundingClientRect().right
		).toBe(3);
		const divider = nudge.querySelector<HTMLElement>('.og-number-input-separator')!;
		await expect(divider.getBoundingClientRect()).toMatchObject({ width: 1, height: 12 });
		await expect(
			sameColor(getComputedStyle(divider).backgroundColor, colors['dark-thick-glass'])
		).toBe(true);
		// No background of their own; hover adds thin glass, as on a subtle button.
		await expect(getComputedStyle(buttons[0]).backgroundColor).toBe('rgba(0, 0, 0, 0)');
		await expect(
			sameColor(getComputedStyle(buttons[0], '::before').backgroundColor, colors['dark-thin-glass'])
		).toBe(true);
		// Pointer-only, like a native number input's steppers.
		await expect(buttons.every((b) => b.tabIndex === -1)).toBe(true);

		// Focus shows the focus line; a focused subtle input takes thin glass.
		await expect(ringOpacity(root('subtle'))).toBe('0');
		await userEvent.click(field('subtle').querySelector('input')!);
		await expect(ringOpacity(root('subtle'))).toBe('1');
		await expect(
			sameColor(getComputedStyle(field('subtle')).backgroundColor, colors['dark-thin-glass'])
		).toBe(true);
		field('subtle').querySelector('input')!.blur();
	}}
>
	<div class="grid">
		<Text variant="caption" as="span"></Text>
		<Text variant="caption" as="span">Icon</Text>
		<Text variant="caption" as="span">No icon</Text>
		<Text variant="caption" as="span">Icon, nudge</Text>
		<Text variant="caption" as="span">Nudge</Text>
		{#each ['default', 'subtle'] as const as appearance (appearance)}
			<Text variant="caption" as="span">{appearance}</Text>
			<span data-case="{appearance}-icon">
				<NumberInput
					{appearance}
					icon={Hash}
					min={0}
					max={9999}
					width={120}
					placeholder="0,000..."
					aria-label="{appearance} with icon"
				/>
			</span>
			<span data-case={appearance}>
				<NumberInput
					{appearance}
					min={0}
					max={9999}
					width={100}
					placeholder="0,000..."
					aria-label={appearance}
				/>
			</span>
			<span data-case="{appearance}-icon-nudge">
				<NumberInput
					{appearance}
					icon={Hash}
					min={0}
					max={9999}
					nudge
					width={160}
					placeholder="0,000..."
					aria-label="{appearance} with icon and nudge"
				/>
			</span>
			<span data-case="{appearance}-nudge">
				<NumberInput
					{appearance}
					min={0}
					max={9999}
					nudge
					width={140}
					placeholder="0,000..."
					aria-label="{appearance} with nudge"
				/>
			</span>
		{/each}
	</div>
</Story>

<Story
	name="Typing"
	asChild
	play={async ({ canvasElement }) => {
		const input = canvasElement.querySelector<HTMLInputElement>('input')!;
		const echo = () => canvasElement.querySelector('[data-testid="echo"]')!.textContent;

		// The value is read when the input loses focus, and shown grouped.
		await userEvent.type(input, '1234');
		await userEvent.tab();
		await expect(typing.value).toBe(1234);
		await expect(input.value).toBe('1,234');
		await expect(echo()).toBe('1234');

		// Out of range: kept within min and max.
		await userEvent.clear(input);
		await userEvent.type(input, '50000{Enter}');
		await expect(typing.value).toBe(9999);
		await expect(input.value).toBe('9,999');

		// Whole numbers only: rounded.
		await userEvent.clear(input);
		await userEvent.type(input, '12.6{Enter}');
		await expect(typing.value).toBe(13);

		// Not a number: the last value comes back.
		await userEvent.clear(input);
		await userEvent.type(input, 'abc{Enter}');
		await expect(typing.value).toBe(13);
		await expect(input.value).toBe('13');

		// Empty clears the value.
		await userEvent.clear(input);
		await userEvent.type(input, '{Enter}');
		await expect(typing.value).toBeNull();

		await expect(input.getAttribute('role')).toBe('spinbutton');
		await expect(input.getAttribute('inputmode')).toBe('numeric');
		input.blur();
	}}
>
	<div class="stack">
		<NumberInput
			bind:value={typing.value}
			min={0}
			max={9999}
			width={100}
			placeholder="0,000..."
			aria-label="Quantity"
		/>
		<Text variant="caption" as="p" data-testid="echo">{typing.value ?? ''}</Text>
	</div>
</Story>

<Story
	name="Nudge"
	asChild
	play={async ({ canvasElement }) => {
		const input = canvasElement.querySelector<HTMLInputElement>('input')!;
		const [down, up] = canvasElement.querySelectorAll<HTMLButtonElement>('.og-button');

		await userEvent.click(up);
		await expect(nudging.value).toBe(9);
		await userEvent.click(up);
		await expect(nudging.value).toBe(10);
		// At the maximum, + is disabled.
		await waitFor(() => expect(up.disabled).toBe(true));
		await userEvent.click(down);
		await expect(nudging.value).toBe(9);
		await expect(up.disabled).toBe(false);

		// Text typed but not yet read is read before nudging.
		await userEvent.clear(input);
		await userEvent.type(input, '2');
		await userEvent.click(down);
		await expect(nudging.value).toBe(1);
		await userEvent.click(down);
		await expect(nudging.value).toBe(0);
		await waitFor(() => expect(down.disabled).toBe(true));

		// Clicking a control keeps focus in the input.
		await expect(document.activeElement).toBe(input);
		input.blur();
		nudging.value = 8;
	}}
>
	<NumberInput bind:value={nudging.value} min={0} max={10} nudge width={100} aria-label="Guests" />
</Story>

<Story
	name="Keyboard"
	asChild
	play={async ({ canvasElement }) => {
		const input = canvasElement.querySelector<HTMLInputElement>('input')!;
		input.focus();
		await userEvent.keyboard('{ArrowUp}');
		await expect(keys.value).toBe(55);
		await userEvent.keyboard('{ArrowDown}{ArrowDown}');
		await expect(keys.value).toBe(45);
		await userEvent.keyboard('{PageUp}');
		await expect(keys.value).toBe(95);
		await userEvent.keyboard('{PageUp}');
		await expect(keys.value).toBe(100);
		await userEvent.keyboard('{Home}');
		await expect(keys.value).toBe(0);
		await userEvent.keyboard('{End}');
		await expect(keys.value).toBe(100);
		await expect(input.getAttribute('aria-valuenow')).toBe('100');
		input.blur();
		keys.value = 50;
	}}
>
	<NumberInput
		bind:value={keys.value}
		min={0}
		max={100}
		step={5}
		icon={Percent}
		width={100}
		aria-label="Opacity"
	/>
</Story>

<Story
	name="Decimals"
	asChild
	play={async ({ canvasElement }) => {
		const input = canvasElement.querySelector<HTMLInputElement>('input')!;
		await expect(input.getAttribute('inputmode')).toBe('decimal');
		await userEvent.type(input, '1234.567{Enter}');
		await expect(decimal.value).toBe(1234.57);
		await expect(input.value).toBe('1,234.57');
		await userEvent.keyboard('{ArrowUp}');
		await expect(decimal.value).toBe(1234.82);
		// A misplaced grouping separator isn't read as 250: the last value comes back.
		await userEvent.clear(input);
		await userEvent.type(input, '2,50{Enter}');
		await expect(decimal.value).toBe(1234.82);
		await expect(input.value).toBe('1,234.82');
		input.blur();
		decimal.value = null;
	}}
>
	<NumberInput
		bind:value={decimal.value}
		min={0}
		max={99999}
		decimals={2}
		step={0.25}
		nudge
		locale="en-US"
		width={150}
		placeholder="0,000.00..."
		aria-label="Price"
	/>
</Story>

<Story
	name="Step finer than decimals"
	asChild
	play={async ({ canvasElement }) => {
		const input = canvasElement.querySelector<HTMLInputElement>('input')!;
		input.focus();
		// Rounding to whole numbers would take 0.5 back to 1; the nudge moves anyway.
		await userEvent.keyboard('{ArrowDown}');
		await expect(fine.value).toBe(0);
		await userEvent.keyboard('{ArrowUp}{ArrowUp}');
		await expect(fine.value).toBe(2);
		input.blur();
		fine.value = 1;
	}}
>
	<NumberInput
		bind:value={fine.value}
		min={0}
		max={10}
		step={0.5}
		width={100}
		aria-label="Servings"
	/>
</Story>

<Story
	name="Disabled"
	asChild
	play={async ({ canvasElement }) => {
		const input = canvasElement.querySelector<HTMLInputElement>('input')!;
		await expect(input.disabled).toBe(true);
		await expect(sameColor(getComputedStyle(input).color, colors['dark-secondary'])).toBe(true);
		const buttons = [...canvasElement.querySelectorAll<HTMLButtonElement>('.og-button')];
		await expect(buttons.every((b) => b.disabled)).toBe(true);
	}}
>
	<NumberInput
		value={42}
		disabled
		nudge
		min={0}
		max={100}
		icon={Hash}
		width={140}
		aria-label="Disabled"
	/>
</Story>

<Story
	name="In a form"
	asChild
	play={async ({ canvasElement }) => {
		const field = canvasElement.querySelector<HTMLElement>('.og-form-field')!;
		const label = field.querySelector('label')!;
		const input = field.querySelector<HTMLInputElement>('input')!;
		await expect(label.htmlFor).toBe(input.id);
		await expect(input.required).toBe(true);
		// Fixed width: it keeps its width and the label takes the rest of the row.
		await expect(
			field.querySelector<HTMLElement>('.og-number-input')!.getBoundingClientRect().width
		).toBe(140);
		// Forms get the plain number.
		const hidden = canvasElement.querySelector<HTMLInputElement>('input[type="hidden"]')!;
		await expect(hidden.name).toBe('guests');
		await expect(hidden.value).toBe('1200');
	}}
>
	<div class="form">
		<Form>
			<FormGroup>
				<FormField label="Guests" description="Including you." required>
					<NumberInput
						name="guests"
						value={1200}
						min={1}
						max={9999}
						nudge
						width={140}
						placeholder="0,000..."
					/>
				</FormField>
			</FormGroup>
		</Form>
	</div>
</Story>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(5, max-content);
		gap: 20px;
		align-items: center;
	}
	.stack {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.form {
		width: 480px;
	}
</style>
