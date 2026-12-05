<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, waitFor } from 'storybook/test';
	import { Button, Switch, Text, TextTransition } from '#lib';

	const { Story } = defineMeta({
		title: 'Motion/TextTransition',
		component: TextTransition,
		tags: ['autodocs'],
		argTypes: {
			by: { control: 'inline-radio', options: ['word', 'character'] },
			direction: { control: 'inline-radio', options: ['up', 'down'] }
		},
		parameters: {
			docs: {
				description: {
					component:
						'Text that changes blurs, fades and lifts away while the new text sharpens and fades in from below, word by word or character by character, each a short stagger after the last. Words or characters at the start that stay the same stay still, so a counter only moves the digits that change. Use `direction="down"` for values that go down. Animating on first show (`animateIn`) and on removal (`animateOut`) is off by default. Timing comes from the text motion tokens; see Animations.md, Text Motion.'
				}
			}
		}
	});

	const phrases = ['Saved', 'Saving changes…', 'Couldn’t save, retrying', 'All changes saved'];
	const demo = $state({ index: 0, count: 1234, shown: true });

	const segments = (root: Element, phase: string) => [
		...root.querySelectorAll<HTMLElement>(
			`.og-text-transition-layer[data-phase="${phase}"] > .og-text-transition-segment`
		)
	];
	const animated = (els: HTMLElement[]) => els.filter((el) => el.getAnimations().length > 0);
	const layers = (root: Element) => root.querySelectorAll('.og-text-transition-layer');
</script>

<Story name="Playground" args={{ by: 'word', direction: 'up' }}>
	{#snippet template(args)}
		<div class="stack">
			<Text variant="title">
				<TextTransition {...args} text={phrases[demo.index % phrases.length]} />
			</Text>
			<Button onclick={() => demo.index++}>Change text</Button>
		</div>
	{/snippet}
</Story>

<Story
	name="Words"
	asChild
	play={async ({ canvasElement }) => {
		const root = canvasElement.querySelector<HTMLElement>('.og-text-transition')!;
		demo.index = 0;
		await waitFor(() => expect(layers(root).length).toBe(1));

		// Nothing animates on first show by default.
		await expect(animated(segments(root, 'still'))).toEqual([]);

		await userEvent.click(canvasElement.querySelector('button')!);
		// The old text leaves while the new one arrives, word by word, staggered.
		await waitFor(() => expect(segments(root, 'out').length).toBe(1));
		const incoming = segments(root, 'in');
		await expect(incoming.map((s) => s.textContent)).toEqual(['Saving', 'changes…']);
		const delays = incoming.map((s) => s.getAnimations()[0]?.effect?.getTiming().delay);
		if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
			await expect(delays).toEqual([0, 30]);
		}
		// Screen readers get the whole new text once; the animated layers are hidden.
		await expect(root.querySelector('.og-text-transition-label')!.textContent).toBe(
			'Saving changes…'
		);
		await expect([...layers(root)].every((l) => l.getAttribute('aria-hidden') === 'true')).toBe(
			true
		);

		// The old version is removed once it has left, and the new one settles with
		// no animation left on it, so nothing holds a blur.
		await waitFor(() => {
			if (layers(root).length !== 1 || segments(root, 'still').length !== 2) {
				throw new Error('Not settled yet');
			}
		});
		await expect(animated(segments(root, 'still'))).toEqual([]);
		demo.index = 0;
	}}
>
	<div class="stack">
		<Text variant="title">
			<TextTransition text={phrases[demo.index % phrases.length]} />
		</Text>
		<Button onclick={() => demo.index++}>Change text</Button>
	</div>
</Story>

<Story
	name="Characters"
	asChild
	play={async ({ canvasElement }) => {
		const root = canvasElement.querySelector<HTMLElement>('.og-text-transition')!;
		demo.count = 1234;
		await waitFor(() => expect(layers(root).length).toBe(1));

		// 1,234 → 1,235: only the last digit changes, so only it moves.
		await userEvent.click(canvasElement.querySelector('button')!);
		await waitFor(() => expect(segments(root, 'in').length).toBe(5));
		const incoming = segments(root, 'in');
		await expect(
			incoming.filter((s) => !s.hasAttribute('data-keep')).map((s) => s.textContent)
		).toEqual(['5']);
		// The old version hides its unchanged characters, so they aren't drawn twice.
		const leaving = segments(root, 'out');
		await expect(
			leaving.filter((s) => getComputedStyle(s).visibility === 'visible').map((s) => s.textContent)
		).toEqual(['4']);
		await waitFor(() => expect(layers(root).length).toBe(1));
		demo.count = 1234;
	}}
>
	<div class="stack">
		<Text variant="title">
			<TextTransition text={demo.count.toLocaleString('en-US')} by="character" direction="down" />
		</Text>
		<Button onclick={() => demo.count++}>Add one</Button>
	</div>
</Story>

<Story
	name="Enter and exit"
	asChild
	play={async ({ canvasElement }) => {
		demo.shown = false;
		const toggle = canvasElement.querySelector<HTMLButtonElement>('[role="switch"]')!;
		await waitFor(() => expect(canvasElement.querySelector('.og-text-transition')).toBeNull());

		// With animateIn, the text animates the first time it shows.
		await userEvent.click(toggle);
		const root = await waitFor(() => {
			const el = canvasElement.querySelector<HTMLElement>('.og-text-transition');
			if (!el) throw new Error('Not shown yet');
			return el;
		});
		await expect(segments(root, 'in').length).toBe(2);

		// With animateOut, it stays while it animates away, then goes.
		await userEvent.click(toggle);
		if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
			await expect(root.isConnected).toBe(true);
			await expect(root.hasAttribute('data-leaving')).toBe(true);
		}
		await waitFor(() => expect(root.isConnected).toBe(false));
	}}
>
	<div class="stack">
		<label class="row">
			<Switch bind:checked={demo.shown} aria-label="Show text" />
			<Text variant="label" as="span">Show text</Text>
		</label>
		<Text variant="title" as="div" class="slot">
			{#if demo.shown}
				<TextTransition text="Hello there" animateIn animateOut />
			{/if}
		</Text>
	</div>
</Story>

<style>
	.stack {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 16px;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	:global(.slot) {
		min-height: 1.5em;
	}
</style>
