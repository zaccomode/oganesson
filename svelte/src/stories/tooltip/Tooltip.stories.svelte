<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, waitFor, within } from 'storybook/test';
	import { Check, CloudOff, Pencil, Settings } from '@lucide/svelte';
	import { IconButton, Tooltip, TooltipProvider } from '#lib';

	const { Story } = defineMeta({
		title: 'Tooltip/Tooltip',
		component: Tooltip,
		tags: ['autodocs'],
		argTypes: {
			iconPosition: { control: 'inline-radio', options: ['left', 'right'] },
			side: { control: 'inline-radio', options: ['top', 'bottom'] },
			colorway: { control: 'inline-radio', options: ['dark', 'primary', 'danger'] }
		},
		parameters: {
			docs: {
				description: {
					component:
						'Tooltips hold their text in the subtitle style and can carry an icon on the left or right (Tooltip Explorations.sketchframe).'
				}
			}
		}
	});

	const tooltipFor = (text: string) =>
		[...document.querySelectorAll<HTMLElement>('.og-tooltip')].find(
			(t) => t.textContent?.trim() === text
		) ?? null;

	async function show(button: HTMLElement, text: string) {
		await userEvent.hover(button);
		await within(document.body).findByText(text, {}, { timeout: 1000 });
		const tip = tooltipFor(text)!;
		// Wait until it's positioned above the button, 2px away.
		await waitFor(() =>
			expect(
				Math.round(button.getBoundingClientRect().top - tip.getBoundingClientRect().bottom)
			).toBe(2)
		);
		return tip;
	}

	async function hide(button: HTMLElement, text: string) {
		await userEvent.unhover(button);
		await waitFor(() => expect(tooltipFor(text)).toBeNull());
	}
</script>

{#snippet button(props: Record<string, unknown>)}
	<button {...props} class="demo">Hover me</button>
{/snippet}

<Story name="Playground" args={{ text: 'Tooltip', icon: Check }}>
	{#snippet template(args)}
		<div class="pad">
			<Tooltip {...args} text={args.text ?? 'Tooltip'} instant trigger={button} />
		</div>
	{/snippet}
</Story>

<!-- Tooltip Explorations.sketchframe: standard, icon left, icon right. -->
<Story
	name="Text and icons"
	asChild
	play={async ({ canvasElement }) => {
		const [plain, left, right] = canvasElement.querySelectorAll<HTMLElement>('.og-button');

		// Subtitle text in an 18px pill, 6px either side, no icon.
		const p = await show(plain, 'Edit');
		await expect(p.classList.contains('og-subtitle')).toBe(true);
		await expect(getComputedStyle(p).fontSize).toBe('11px');
		await expect(p.getBoundingClientRect().height).toBe(18);
		await expect(getComputedStyle(p).paddingLeft).toBe('6px');
		await expect(getComputedStyle(p).paddingRight).toBe('6px');
		await expect(p.querySelector('.og-icon')).toBeNull();
		await hide(plain, 'Edit');

		// Icon on the left: 12px, 4px from the edge and 2px from the text.
		const il = await show(left, 'Synced');
		const iconL = il.querySelector<HTMLElement>('.og-icon')!;
		await expect(il.firstElementChild).toBe(iconL);
		await expect(iconL.getBoundingClientRect()).toMatchObject({ width: 12, height: 12 });
		await expect(getComputedStyle(il).paddingLeft).toBe('4px');
		await expect(getComputedStyle(il).paddingRight).toBe('6px');
		await expect(getComputedStyle(il).columnGap).toBe('2px');
		await expect(il.getBoundingClientRect().height).toBe(18);
		// Icons draw in the tooltip's text colour.
		await expect(getComputedStyle(iconL).color).toBe(getComputedStyle(il).color);
		await hide(left, 'Synced');

		// Icon on the right: mirrored.
		const ir = await show(right, 'Offline');
		const iconR = ir.querySelector<HTMLElement>('.og-icon')!;
		await expect(ir.lastElementChild).toBe(iconR);
		await expect(getComputedStyle(ir).paddingLeft).toBe('6px');
		await expect(getComputedStyle(ir).paddingRight).toBe('4px');
		await hide(right, 'Offline');
	}}
>
	<TooltipProvider>
		<div class="row pad">
			<IconButton icon={Pencil} label="Edit" tooltip="instant" />
			{#snippet synced(props: Record<string, unknown>)}
				<IconButton {...props} icon={Settings} label="Sync settings" tooltip={false} />
			{/snippet}
			<Tooltip text="Synced" icon={Check} instant trigger={synced} />
			{#snippet offline(props: Record<string, unknown>)}
				<IconButton
					{...props}
					icon={Settings}
					label="Connection settings"
					colorway="danger"
					tooltip={false}
				/>
			{/snippet}
			<Tooltip
				text="Offline"
				icon={CloudOff}
				iconPosition="right"
				colorway="danger"
				instant
				trigger={offline}
			/>
		</div>
	</TooltipProvider>
</Story>

<style>
	.row {
		display: flex;
		gap: 24px;
	}
	.pad {
		padding: 40px 24px;
	}
	.demo {
		font: inherit;
	}
</style>
