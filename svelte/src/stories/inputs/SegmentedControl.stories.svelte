<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, waitFor } from 'storybook/test';
	import { Form, FormField, FormGroup, SegmentedControl, Text } from '#lib';
	import { colors } from '#lib/tokens.js';
	import { sameColor } from '../color.js';

	const { Story } = defineMeta({
		title: 'Inputs/SegmentedControl',
		component: SegmentedControl,
		tags: ['autodocs'],
		parameters: {
			docs: {
				description: {
					component:
						'Choose exactly one of two to five options (Inputs.md), built on Bits UI’s radio group. Labels are a word or two; segments share the width equally, sized to the longest label. The selected segment’s dark pill slides between segments, masking the labels white where it covers them. Arrow keys move and select, like radio buttons.'
				}
			}
		}
	});

	const views = [
		{ value: 'day', label: 'Day' },
		{ value: 'week', label: 'Week' },
		{ value: 'month', label: 'Month' },
		{ value: 'year', label: 'Year' }
	];

	const five = [
		{ value: '1', label: 'Option 1' },
		{ value: '2', label: 'Option 2' },
		{ value: '3', label: 'Option 3' },
		{ value: '4', label: 'Option 4' },
		{ value: '5', label: 'Option 5' }
	];

	const picked = $state({ value: 'week' });
	const keyboard = $state({ value: 'day' });

	/** Within a pixel: WebKit lays grid tracks out in 1/64px units. */
	const near = (a: number, b: number) => Math.abs(a - b) < 1;

	const options = (root: Element) => [
		...root.querySelectorAll<HTMLButtonElement>('.og-segmented-control-option')
	];
</script>

<Story name="Playground" args={{ value: '1' }}>
	{#snippet template(args)}
		<SegmentedControl {...args} items={five} aria-label="Playground" />
	{/snippet}
</Story>

<Story
	name="Styles"
	asChild
	play={async ({ canvasElement }) => {
		const track = canvasElement.querySelector<HTMLElement>('.og-segmented-control-track')!;
		const t = track.getBoundingClientRect();
		const segs = options(track);

		// Inputs-Segmented Control.sketchframe: a 34px pill of thin glass with 2px
		// padding, holding equal 30px pill segments.
		await expect(t.height).toBe(34);
		await expect(getComputedStyle(track).borderRadius).toBe('17px');
		await expect(
			sameColor(getComputedStyle(track).backgroundColor, colors['dark-thin-glass'])
		).toBe(true);
		const widths = segs.map((s) => s.getBoundingClientRect().width);
		await expect(widths.every((w) => near(w, widths[0]))).toBe(true);
		await expect(segs[0].getBoundingClientRect().height).toBe(30);
		await expect(segs[0].getBoundingClientRect().left - t.left).toBe(2);
		await expect(t.right - segs[4].getBoundingClientRect().right).toBe(2);
		await expect(getComputedStyle(segs[1]).padding).toBe('6px 12px');

		// Selected: a dark layer with white labels laid exactly over the segments and
		// masked to the selected one. Others: dark labels, thin glass on hover.
		const selection = track.querySelector<HTMLElement>('.og-segmented-control-selection')!;
		await expect(selection.getAttribute('aria-hidden')).toBe('true');
		await expect(getComputedStyle(selection).backgroundColor).toBe('rgb(33, 37, 43)');
		await expect(getComputedStyle(selection).color).toBe('rgb(255, 255, 255)');
		await expect(getComputedStyle(selection).clipPath).toMatch(/^inset\(.*round 15px\)$/);
		const copies = [...selection.children].map((c) => c.getBoundingClientRect());
		const labels = segs.map((s) => s.querySelector('span')!.getBoundingClientRect());
		for (const [i, copy] of copies.entries()) {
			await expect(near(copy.left + copy.width / 2, labels[i].left + labels[i].width / 2)).toBe(
				true
			);
			await expect(near(copy.top + copy.height / 2, labels[i].top + labels[i].height / 2)).toBe(
				true
			);
		}
		await expect(getComputedStyle(segs[1]).color).toBe('rgb(33, 37, 43)');
		// No press layer on any segment.
		for (const seg of segs) {
			await expect(getComputedStyle(seg, '::after').backgroundColor).toBe('rgba(0, 0, 0, 0)');
		}
		// The slide uses its own ease-out-cubic curve.
		await expect(getComputedStyle(selection).transitionTimingFunction).toBe(
			'cubic-bezier(0.215, 0.61, 0.355, 1)'
		);
		// Label colours change by masking, not by transitioning colour.
		await expect(getComputedStyle(segs[0]).transitionProperty).not.toContain('color');
		await expect(
			sameColor(getComputedStyle(segs[1], '::before').backgroundColor, colors['dark-thin-glass'])
		).toBe(true);
		await expect(getComputedStyle(segs[0], '::before').backgroundColor).toBe('rgba(0, 0, 0, 0)');
	}}
>
	<SegmentedControl value="1" items={five} aria-label="Options" />
</Story>

<Story
	name="Choosing"
	asChild
	play={async ({ canvasElement }) => {
		const segs = options(canvasElement);
		const track = canvasElement.querySelector<HTMLElement>('.og-segmented-control-track')!;
		const selection = track.querySelector<HTMLElement>('.og-segmented-control-selection')!;
		await expect(segs.map((s) => s.getAttribute('role'))).toEqual(Array(4).fill('radio'));

		await userEvent.click(segs[2]);
		await expect(picked.value).toBe('month');
		await expect(segs[2].getAttribute('aria-checked')).toBe('true');
		// The mask slides over to the chosen segment.
		await expect(track.style.getPropertyValue('--og-segment-index')).toBe('2');
		await waitFor(() => expect(selection.getAnimations().length).toBe(0));
		await expect(canvasElement.querySelector('[data-testid="echo"]')!.textContent).toBe('month');
		picked.value = 'week';
	}}
>
	<div class="stack">
		<SegmentedControl bind:value={picked.value} items={views} aria-label="View" />
		<Text variant="caption" as="p" data-testid="echo">{picked.value}</Text>
	</div>
</Story>

<Story
	name="Keyboard"
	asChild
	play={async ({ canvasElement }) => {
		const segs = options(canvasElement);
		const ring = canvasElement.querySelector<SVGElement>('.og-focus-ring')!;
		(document.activeElement as HTMLElement | null)?.blur();

		// One tab stop: the selected segment. Focus shows for the keyboard only.
		await expect(getComputedStyle(ring).opacity).toBe('0');
		await userEvent.tab();
		await expect(document.activeElement).toBe(segs[0]);
		await expect(getComputedStyle(ring).opacity).toBe('1');

		// Arrow keys move and select; they wrap around.
		await userEvent.keyboard('{ArrowRight}');
		await expect(keyboard.value).toBe('week');
		await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
		await expect(keyboard.value).toBe('year');
		(document.activeElement as HTMLElement).blur();
		keyboard.value = 'day';
	}}
>
	<SegmentedControl bind:value={keyboard.value} items={views} aria-label="View" />
</Story>

<Story
	name="Disabled"
	asChild
	play={async ({ canvasElement }) => {
		const whole = canvasElement.querySelector<HTMLElement>(
			'[data-case="all"] .og-segmented-control'
		)!;
		await expect(getComputedStyle(whole).opacity).toBe('0.5');
		await expect(options(whole).every((s) => s.disabled)).toBe(true);

		const one = options(canvasElement.querySelector('[data-case="one"]')!);
		await expect(one[3].disabled).toBe(true);
		await expect(sameColor(getComputedStyle(one[3]).color, colors['dark-secondary'])).toBe(true);
	}}
>
	<div class="stack">
		<span data-case="all">
			<SegmentedControl value="week" items={views} disabled aria-label="Disabled" />
		</span>
		<span data-case="one">
			<SegmentedControl
				value="day"
				items={views.map((v) => ({ ...v, disabled: v.value === 'year' }))}
				aria-label="One disabled"
			/>
		</span>
	</div>
</Story>

<Story
	name="Stretched"
	asChild
	play={async ({ canvasElement }) => {
		const control = canvasElement.querySelector<HTMLElement>('.og-segmented-control')!;
		await expect(control.getBoundingClientRect().width).toBe(500);
		const widths = options(control).map((s) => s.getBoundingClientRect().width);
		await expect(widths.every((w) => near(w, widths[0]))).toBe(true);
	}}
>
	<SegmentedControl value="1" items={five.slice(0, 3)} style="width: 500px" aria-label="Wide" />
</Story>

<Story
	name="In a form"
	asChild
	play={async ({ canvasElement }) => {
		const field = canvasElement.querySelector<HTMLElement>('.og-form-field')!;
		const label = field.querySelector('label')!;
		const group = field.querySelector<HTMLElement>('[role="radiogroup"]')!;
		// The field's label names the group, and its description describes it.
		await expect(group.getAttribute('aria-labelledby')).toBe(label.id);
		await expect(group.getAttribute('aria-describedby')).toBe(
			field.querySelector('.og-form-field-description')!.id
		);
	}}
>
	<div class="form">
		<Form>
			<FormGroup>
				<FormField label="Calendar view" description="What the calendar opens to.">
					<SegmentedControl value="week" items={views.slice(0, 3)} />
				</FormField>
			</FormGroup>
		</Form>
	</div>
</Story>

<style>
	.stack {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 12px;
	}
	.form {
		width: 480px;
	}
</style>
