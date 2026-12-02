<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, waitFor, within } from 'storybook/test';
	import { Check, CloudOff, Pencil, Search, Settings } from '@lucide/svelte';
	import { IconButton, Tooltip, TooltipProvider } from '#lib';

	const { Story } = defineMeta({
		title: 'Tooltip/Tooltip',
		component: Tooltip,
		tags: ['autodocs'],
		argTypes: {
			size: { control: 'inline-radio', options: ['regular', 'large'] },
			iconPosition: { control: 'inline-radio', options: ['left', 'right'] },
			side: { control: 'inline-radio', options: ['top', 'bottom'] },
			colorway: { control: 'inline-radio', options: ['dark', 'primary', 'danger'] }
		},
		parameters: {
			docs: {
				description: {
					component:
						'Tooltips come in two sizes. **Regular** holds caption text and is what icon buttons use by default. **Large** holds subtitle text and can carry an icon on its left or right, for tooltips that need to be easier to read or say a little more (Tooltip Explorations.sketchframe).'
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

<Story name="Playground" args={{ text: 'Tooltip', size: 'large', icon: Check }}>
	{#snippet template(args)}
		<div class="pad">
			<Tooltip {...args} text={args.text ?? 'Tooltip'} instant trigger={button} />
		</div>
	{/snippet}
</Story>

<!-- Tooltip Explorations.sketchframe: standard, icon left, icon right. -->
<Story
	name="Sizes and icons"
	asChild
	play={async ({ canvasElement }) => {
		const [regular, large, left, right] = canvasElement.querySelectorAll<HTMLElement>('.og-button');

		// Regular: caption text in a 16px pill.
		const r = await show(regular, 'Search');
		await expect(r.classList.contains('og-caption')).toBe(true);
		await expect(getComputedStyle(r).fontSize).toBe('9px');
		await expect(r.getBoundingClientRect().height).toBe(16);
		await expect(r.querySelector('.og-icon')).toBeNull();
		await hide(regular, 'Search');

		// Large: subtitle text in an 18px pill, 6px either side.
		const l = await show(large, 'Edit');
		await expect(l.classList.contains('og-subtitle')).toBe(true);
		await expect(getComputedStyle(l).fontSize).toBe('11px');
		await expect(l.getBoundingClientRect().height).toBe(18);
		await expect(getComputedStyle(l).paddingLeft).toBe('6px');
		await expect(getComputedStyle(l).paddingRight).toBe('6px');
		await hide(large, 'Edit');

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
			<IconButton icon={Search} label="Search" tooltip="instant" />
			<IconButton icon={Pencil} label="Edit" tooltip="instant" tooltipSize="large" />
			{#snippet synced(props: Record<string, unknown>)}
				<IconButton {...props} icon={Settings} label="Sync settings" tooltip={false} />
			{/snippet}
			<Tooltip text="Synced" size="large" icon={Check} instant trigger={synced} />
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
				size="large"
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
