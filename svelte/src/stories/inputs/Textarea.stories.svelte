<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, waitFor } from 'storybook/test';
	import { Form, FormField, FormGroup, Text, Textarea } from '#lib';
	import { colors } from '#lib/tokens.js';
	import { sameColor } from '../color.js';

	const { Story } = defineMeta({
		title: 'Inputs/Textarea',
		component: Textarea,
		tags: ['autodocs'],
		argTypes: {
			appearance: { control: 'inline-radio', options: ['default', 'subtle'] },
			resize: { control: 'inline-radio', options: ['none', 'vertical', 'horizontal', 'both'] }
		},
		parameters: {
			docs: {
				description: {
					component:
						'Multi-line input for longer, unformatted text (Inputs.md). Shares the text input’s **default** and **subtle** styles. Choose which directions it resizes in with `resize`; a resizable textarea needs a minimum and maximum size in each of those directions. Inside a `<FormField>` it takes the full width with the label above; where its placeholder explains it, it can sit in a group without a label.'
				}
			}
		}
	});

	const typing = $state({ value: '' });

	const ringOpacity = (root: Element) =>
		getComputedStyle(root.querySelector('.og-focus-ring')!).opacity;

	/** Drags an element by (dx, dy) with the mouse. */
	async function dragBy(target: Element, dx: number, dy: number) {
		const box = target.getBoundingClientRect();
		const x = box.left + box.width / 2;
		const y = box.top + box.height / 2;
		await userEvent.pointer([
			{ keys: '[MouseLeft>]', target, coords: { clientX: x, clientY: y } },
			{ target, coords: { clientX: x + dx / 2, clientY: y + dy / 2 } },
			{ target, coords: { clientX: x + dx, clientY: y + dy } },
			{ keys: '[/MouseLeft]', target, coords: { clientX: x + dx, clientY: y + dy } }
		]);
	}
</script>

<Story
	name="Playground"
	args={{
		appearance: 'default',
		resize: 'both',
		minWidth: 200,
		maxWidth: 480,
		minHeight: 60,
		maxHeight: 240,
		height: 80,
		placeholder: 'Write something longer...'
	}}
>
	{#snippet template(args)}
		<div class="field">
			<Textarea {...args} aria-label="Playground" />
		</div>
	{/snippet}
</Story>

<Story
	name="Styles"
	asChild
	play={async ({ canvasElement }) => {
		const field = (c: string) =>
			canvasElement.querySelector<HTMLElement>(`[data-case="${c}"] .og-textarea-field`)!;
		const box = (c: string) =>
			canvasElement.querySelector<HTMLElement>(`[data-case="${c}"] .og-textarea-box`)!;

		// Inputs-Textarea.sketchframe: 80px tall, 8px padding, 8px corners.
		await expect(field('default').getBoundingClientRect().height).toBe(80);
		const textarea = field('default').querySelector('textarea')!;
		await expect(getComputedStyle(textarea).padding).toBe('8px');
		await expect(getComputedStyle(textarea).fontSize).toBe('14px');
		await expect(
			sameColor(getComputedStyle(field('default')).backgroundColor, colors['dark-thin-glass'])
		).toBe(true);
		await expect(getComputedStyle(field('subtle')).backgroundColor).toBe('rgba(0, 0, 0, 0)');
		await expect(
			sameColor(getComputedStyle(textarea, '::placeholder').color, colors['dark-secondary'])
		).toBe(true);

		// The resize indicator: 12px, 4px in from the bottom-right corner.
		const handle = field('default').querySelector('.og-textarea-resize')!;
		const f = field('default').getBoundingClientRect();
		const h = handle.getBoundingClientRect();
		await expect(h.width).toBe(12);
		await expect(f.right - h.right).toBe(4);
		await expect(f.bottom - h.bottom).toBe(4);

		// No press layer: focusing the field is feedback enough.
		await expect(getComputedStyle(field('default'), '::after').backgroundColor).toBe(
			'rgba(0, 0, 0, 0)'
		);

		// Focus shows the focus line.
		await expect(ringOpacity(box('default'))).toBe('0');
		await userEvent.click(textarea);
		await expect(ringOpacity(box('default'))).toBe('1');

		// The default style doesn't change on hover; the subtle style takes thin glass
		// while hovered (Inputs.md: Standard Input States).
		await expect(getComputedStyle(field('default'), '::before').backgroundColor).toBe(
			'rgba(0, 0, 0, 0)'
		);
		await expect(
			sameColor(
				getComputedStyle(field('subtle'), '::before').backgroundColor,
				colors['dark-thin-glass']
			)
		).toBe(true);

		// Clicking the padding around the text focuses the textarea.
		const subtle = field('subtle');
		const rect = subtle.getBoundingClientRect();
		await userEvent.pointer({
			keys: '[MouseLeft]',
			target: subtle,
			coords: { clientX: rect.left + 2, clientY: rect.top + 2 }
		});
		await waitFor(() => expect(document.activeElement).toBe(subtle.querySelector('textarea')));
		// A focused subtle textarea takes the thin glass background.
		await expect(
			sameColor(getComputedStyle(subtle).backgroundColor, colors['dark-thin-glass'])
		).toBe(true);
		subtle.querySelector('textarea')!.blur();
	}}
>
	<div class="grid">
		{#each ['default', 'subtle'] as const as appearance (appearance)}
			<Text variant="caption" as="span">{appearance}</Text>
			<div class="field" data-case={appearance}>
				<Textarea
					height={80}
					{appearance}
					resize="vertical"
					minHeight={60}
					maxHeight={200}
					placeholder="Write something longer..."
					aria-label={appearance}
				/>
			</div>
		{/each}
	</div>
</Story>

<Story
	name="Resizing"
	asChild
	play={async ({ canvasElement }) => {
		const box = (c: string) =>
			canvasElement.querySelector<HTMLElement>(`[data-case="${c}"] .og-textarea-box`)!;
		const handle = (c: string) => box(c).querySelector('.og-textarea-resize');

		await expect(handle('none')).toBeNull();

		// Vertical: height follows the pointer, width doesn't.
		const vertical = box('vertical');
		const width = vertical.offsetWidth;
		await dragBy(handle('vertical')!, 40, 30);
		await expect(vertical.offsetHeight).toBe(110);
		await expect(vertical.offsetWidth).toBe(width);

		// Clamped to the maximum and minimum.
		await dragBy(handle('vertical')!, 0, 500);
		await expect(vertical.offsetHeight).toBe(160);
		await dragBy(handle('vertical')!, 0, -500);
		await expect(vertical.offsetHeight).toBe(60);

		// Horizontal: width only.
		const horizontal = box('horizontal');
		await dragBy(handle('horizontal')!, -60, 40);
		await expect(horizontal.offsetWidth).toBe(200);
		await expect(horizontal.offsetHeight).toBe(80);

		// Both directions.
		const both = box('both');
		await dragBy(handle('both')!, 20, 20);
		await expect(both.offsetWidth).toBe(260);
		await expect(both.offsetHeight).toBe(100);
	}}
>
	<div class="stack">
		<Text variant="caption" as="span">none</Text>
		<div class="wide" data-case="none">
			<Textarea height={80} placeholder="Can't be resized..." aria-label="Not resizable" />
		</div>
		<Text variant="caption" as="span">vertical (60–160px)</Text>
		<div class="wide" data-case="vertical">
			<Textarea
				height={80}
				resize="vertical"
				minHeight={60}
				maxHeight={160}
				placeholder="Drag the corner up or down..."
				aria-label="Vertical"
			/>
		</div>
		<Text variant="caption" as="span">horizontal (160–400px)</Text>
		<div class="wide" data-case="horizontal">
			<Textarea
				height={80}
				resize="horizontal"
				width={260}
				minWidth={160}
				maxWidth={400}
				placeholder="Drag the corner left or right..."
				aria-label="Horizontal"
			/>
		</div>
		<Text variant="caption" as="span">both</Text>
		<div class="wide" data-case="both">
			<Textarea
				height={80}
				resize="both"
				width={240}
				minWidth={160}
				maxWidth={400}
				minHeight={60}
				maxHeight={200}
				placeholder="Drag the corner any way..."
				aria-label="Both"
			/>
		</div>
	</div>
</Story>

<Story
	name="Typing"
	asChild
	play={async ({ canvasElement }) => {
		const textarea = canvasElement.querySelector<HTMLTextAreaElement>('textarea')!;
		await userEvent.type(textarea, 'First line{enter}Second line');
		await expect(canvasElement.querySelector('[data-testid="echo"]')!.textContent).toBe(
			'First line\nSecond line'
		);
		await expect(getComputedStyle(textarea).color).toBe('rgb(33, 37, 43)');
		textarea.blur();
	}}
>
	<div class="field">
		<Textarea
			height={80}
			bind:value={typing.value}
			placeholder="Write something longer..."
			aria-label="Notes"
		/>
		<Text variant="caption" as="p" data-testid="echo" style="white-space: pre-wrap">
			{typing.value}
		</Text>
	</div>
</Story>

<Story
	name="Disabled"
	asChild
	play={async ({ canvasElement }) => {
		const textarea = canvasElement.querySelector<HTMLTextAreaElement>('textarea')!;
		await expect(textarea.disabled).toBe(true);
		await expect(sameColor(getComputedStyle(textarea).color, colors['dark-secondary'])).toBe(true);
		// A disabled textarea can't be resized, so it has no indicator.
		await expect(canvasElement.querySelector('.og-textarea-resize')).toBeNull();
	}}
>
	<div class="field">
		<Textarea
			height={80}
			value="Read only value"
			disabled
			resize="vertical"
			minHeight={60}
			maxHeight={200}
			aria-label="Disabled"
		/>
	</div>
</Story>

<Story
	name="In a form"
	asChild
	play={async ({ canvasElement }) => {
		const field = canvasElement.querySelector<HTMLElement>('.og-form-field')!;
		const label = field.querySelector('label')!;
		const textarea = field.querySelector('textarea')!;
		// The label points at the textarea and sits above it.
		await expect(label.htmlFor).toBe(textarea.id);
		await expect(label.getBoundingClientRect().bottom).toBeLessThanOrEqual(
			textarea.getBoundingClientRect().top
		);
		// The textarea spans the field out to the group's padding edge.
		const group = canvasElement.querySelector<HTMLElement>('.og-form-group-body')!;
		const g = group.getBoundingClientRect();
		const t = textarea.getBoundingClientRect();
		await expect(t.left - g.left).toBe(8);
		await expect(g.right - t.right).toBe(8);
	}}
>
	<div class="form">
		<Form>
			<FormGroup>
				<FormField label="Description" description="Shown on the project page." required>
					<Textarea height={80} placeholder="A short summary..." />
				</FormField>
			</FormGroup>
			<FormGroup title="Feedback">
				<Textarea
					height={80}
					resize="vertical"
					minHeight={80}
					maxHeight={240}
					placeholder="Tell us what you think..."
					aria-label="Feedback"
				/>
			</FormGroup>
		</Form>
	</div>
</Story>

<style>
	.grid {
		display: grid;
		grid-template-columns: max-content 320px;
		gap: 20px;
		align-items: start;
	}
	.stack {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.field {
		width: 320px;
	}
	.wide {
		width: 420px;
	}
	.form {
		width: 560px;
	}
</style>
