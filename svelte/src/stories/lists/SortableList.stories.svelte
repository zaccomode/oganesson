<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, waitFor } from 'storybook/test';
	import { Form, FormGroup, SortableHandle, SortableList, Text, TextInput } from '#lib';
	import type { SortableHandleProps } from '#lib';

	type Step = { key: string; text: string };
	type Ingredient = { key: string; name: string; amount: string };
	import { motion } from '#lib/tokens.js';

	const { Story } = defineMeta({
		title: 'Lists/SortableList',
		component: SortableList,
		tags: ['autodocs'],
		parameters: {
			docs: {
				description: {
					component:
						"A list people can reorder by dragging a row's handle, or with Up and Down while the handle is focused. The dragged row lifts onto Background 2 (acrylic) with the elevated shadow and follows the pointer; the others slide out of its way, and on release it settles into its slot, all on the `--og-*-movement` tokens. Spread the `row` snippet's `handle` on a `<SortableHandle>`. Inside a `<FormGroup>`, rows are separated like its items, and the group drops its squircle clip while a row is lifted so the row's edges and shadow show."
				}
			}
		}
	});

	const steps: { items: Step[] } = $state({
		items: [
			{ key: 'a', text: 'Preheat the oven to 200°C.' },
			{ key: 'b', text: 'Chop the vegetables into even pieces.' },
			{ key: 'c', text: 'Toss with oil and salt.' },
			{ key: 'd', text: 'Roast for 35 minutes, turning halfway.' }
		]
	});

	const ingredients: { items: Ingredient[] } = $state({
		items: [
			{ key: 'flour', name: 'Flour', amount: '200g' },
			{ key: 'butter', name: 'Butter', amount: '100g' },
			{ key: 'sugar', name: 'Sugar', amount: '80g' }
		]
	});

	const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
	const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
	const texts = (root: Element) =>
		[...root.querySelectorAll('[data-testid="step"]')].map((el) => el.textContent);

	function pointer(type: string, target: EventTarget, clientY: number, clientX = 20) {
		target.dispatchEvent(
			new PointerEvent(type, {
				bubbles: true,
				cancelable: true,
				pointerId: 1,
				isPrimary: true,
				button: 0,
				clientX,
				clientY
			})
		);
	}
</script>

<Story
	name="In a form group"
	asChild
	play={async ({ canvasElement }) => {
		const list = canvasElement.querySelector<HTMLElement>('.og-sortable')!;
		const body = canvasElement.querySelector<HTMLElement>('.og-form-group-body')!;
		const handles = () => [...list.querySelectorAll<HTMLElement>('.og-sortable-handle')];
		const rows = () => [...list.querySelectorAll<HTMLElement>(':scope > li')];
		const original = texts(list);

		// Handles are named and advertise their keys.
		await expect(handles()[1].getAttribute('aria-label')).toBe('Move step 2');
		await expect(handles()[1].getAttribute('aria-keyshortcuts')).toBe('ArrowUp ArrowDown');
		await expect(getComputedStyle(handles()[0]).cursor).toBe('grab');
		await expect(getComputedStyle(handles()[0]).touchAction).toBe('none');

		// Rows after the first are separated by a line, inset 8px from the row's edges.
		const line = getComputedStyle(rows()[1], '::before');
		await expect(line.borderTopWidth).toBe('1px');
		await expect(line.left).toBe('8px');
		await expect(getComputedStyle(rows()[0], '::before').content).toBe('none');

		// Keyboard: Down moves the row, and focus stays on its handle.
		handles()[0].focus();
		await userEvent.keyboard('{ArrowDown}');
		await waitFor(() =>
			expect(texts(list)).toEqual([original[1], original[0], ...original.slice(2)])
		);
		await waitFor(() => expect(document.activeElement).toBe(handles()[1]));
		await expect(document.activeElement!.getAttribute('aria-label')).toBe('Move step 2');
		await expect(canvasElement.querySelector('[role="status"]')!.textContent).toBe(
			'Moved to position 2 of 4'
		);
		await userEvent.keyboard('{ArrowUp}');
		await waitFor(() => expect(texts(list)).toEqual(original));
		// At the top, Up does nothing.
		await userEvent.keyboard('{ArrowUp}');
		await expect(texts(list)).toEqual(original);
		if (!reduced()) await sleep(motion.movementMs + 50);

		// Pointer: the row lifts and follows the pointer; the group lets go of its clip.
		const first = rows()[0];
		const handle = handles()[0];
		const start = handle.getBoundingClientRect();
		const y0 = start.top + start.height / 2;
		pointer('pointerdown', handle, y0, start.left + 4);
		await waitFor(() => expect(first.hasAttribute('data-dragging')).toBe(true));
		await expect(body.hasAttribute('data-lifted')).toBe(true);
		await expect(document.documentElement.classList.contains('og-sortable-dragging')).toBe(true);
		await waitFor(() => expect(getComputedStyle(body).clipPath).toBe('none'));

		pointer('pointermove', window, y0 + 10);
		await waitFor(() => expect(first.style.translate).toBe('0px 10px'));
		await expect(texts(list)).toEqual(original);

		// Past the middle of the third row, it's moved down two places, and still
		// sits under the pointer.
		const third = rows()[2].getBoundingClientRect();
		const target = third.top + third.height * 0.75;
		pointer('pointermove', window, target);
		await waitFor(() =>
			expect(texts(list)).toEqual([original[1], original[2], original[0], original[3]])
		);
		await waitFor(() => {
			const r = first.getBoundingClientRect();
			// Scaled 1.02 about its centre; the grab point stays within the row.
			void expect(target).toBeGreaterThan(r.top);
			void expect(target).toBeLessThan(r.bottom);
		});

		// Released (even over another element), it settles and the group's clip returns.
		pointer('pointerup', document.body, target);
		await waitFor(() => expect(first.hasAttribute('data-dragging')).toBe(false));
		await expect(document.documentElement.classList.contains('og-sortable-dragging')).toBe(false);
		await waitFor(() => expect(first.hasAttribute('data-lifted')).toBe(false));
		await waitFor(() => expect(body.hasAttribute('data-lifted')).toBe(false));
		await waitFor(() => expect(getComputedStyle(body).clipPath).not.toBe('none'));
		await expect(steps.items.map((s) => s.key)).toEqual(['b', 'c', 'a', 'd']);

		// Put it back for the next run.
		steps.items = [...steps.items].sort((a, b) => a.key.localeCompare(b.key));
	}}
>
	<div class="form-500">
		<Form>
			<FormGroup title="Method">
				<SortableList bind:items={steps.items} label={(_: Step, i: number) => `Move step ${i + 1}`}>
					{#snippet row(step: Step, i: number, handle: SortableHandleProps)}
						<SortableHandle {...handle} />
						<Text as="span" variant="subtitle">{i + 1}</Text>
						<Text as="span" data-testid="step">{step.text}</Text>
					{/snippet}
				</SortableList>
			</FormGroup>
		</Form>
	</div>
</Story>

<Story name="With inputs" asChild>
	<div class="form-500">
		<Form>
			<FormGroup title="Ingredients">
				<SortableList
					bind:items={ingredients.items}
					label={(item: Ingredient) => `Move ${item.name}`}
				>
					{#snippet row(item: Ingredient, index: number, handle: SortableHandleProps)}
						<SortableHandle {...handle} />
						<div class="inputs" data-index={index}>
							<TextInput bind:value={item.name} aria-label="Ingredient" />
							<TextInput bind:value={item.amount} aria-label="Amount" />
						</div>
					{/snippet}
				</SortableList>
			</FormGroup>
		</Form>
	</div>
</Story>

<style>
	.form-500 {
		width: 500px;
	}
	.inputs {
		display: flex;
		flex: 1;
		gap: 8px;
	}
</style>
