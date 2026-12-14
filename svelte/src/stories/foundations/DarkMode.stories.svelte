<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { expect, userEvent, waitFor } from 'storybook/test';
	import { Component as Placeholder, Copy, Ellipsis, Pencil, Trash2 } from '@lucide/svelte';
	import {
		Button,
		Dialog,
		FormField,
		FormGroup,
		IconButton,
		Menu,
		MenuItem,
		SegmentedControl,
		Switch,
		Text,
		Toolbar,
		ToolbarGroup,
		ToolbarSeparator,
		TooltipProvider
	} from '#lib';
	import { backgroundPalette, palette } from '#lib/tokens.js';
	import { sameColor } from '../color.js';

	const { Story } = defineMeta({
		title: 'Foundations/Dark Mode',
		tags: ['autodocs'],
		parameters: {
			docs: {
				description: {
					component:
						'Oganesson follows the system’s light or dark appearance. To fix the mode, set `data-og-theme="light"` or `"dark"` on `<html>` for the whole app, or on any element for just that part of the page (Colors.md, Dark Mode). Menus, tooltips, selects and modals opened from inside it take its mode with them, even though they’re portalled to the end of the page. Use the **Theme** toolbar to switch every story.'
				}
			}
		}
	});

	const views = [
		{ value: 'day', label: 'Day' },
		{ value: 'week', label: 'Week' },
		{ value: 'month', label: 'Month' }
	];
	const view = $state({ value: 'week' });

	const menu = () => document.querySelector<HTMLElement>('.og-menu');
</script>

{#snippet more({ props, open }: { props: Record<string, unknown>; open: boolean })}
	<IconButton {...props} active={open} icon={Ellipsis} label="More" tooltip={false} />
{/snippet}

{#snippet confirm({ props }: { props: Record<string, unknown> })}
	<Button {...props}>Delete…</Button>
{/snippet}

<!-- A dark part of a light page: Toolbars (Dark), Inputs-Switch and Inputs-Segmented
     Control sketchframes. -->
<Story
	name="Dark Section"
	asChild
	play={async ({ canvasElement }) => {
		const section = canvasElement.querySelector<HTMLElement>('[data-og-theme="dark"]')!;
		const color = (selector: string, property: 'color' | 'backgroundColor' = 'color') =>
			getComputedStyle(section.querySelector<HTMLElement>(selector)!)[property];

		// The page: dark Background 1, White text.
		await expect(
			sameColor(getComputedStyle(section).backgroundColor, backgroundPalette.dark['1'])
		).toBe(true);
		await expect(getComputedStyle(section.querySelector('h2')!).color).toBe('rgb(255, 255, 255)');

		// Toolbar groups: the dark elevated acrylic with the stronger, five-layer shadow.
		await expect(
			sameColor(
				color('.og-toolbar-group-surface', 'backgroundColor'),
				backgroundPalette.dark.elevated
			)
		).toBe(true);
		await expect(
			getComputedStyle(section.querySelector('.og-toolbar-group')!).boxShadow.split('rgba').length -
				1
		).toBe(5);
		// Separators: White Thick Glass. Subtle buttons: White foreground, active White Thin Glass.
		await expect(
			sameColor(
				color('.og-toolbar-separator', 'backgroundColor'),
				palette.dark['white-thick-glass']
			)
		).toBe(true);
		await expect(color('.og-button')).toBe('rgb(255, 255, 255)');
		await expect(
			sameColor(
				color('.og-button[data-og-active]', 'backgroundColor'),
				palette.dark['white-thin-glass']
			)
		).toBe(true);

		// Switches: on, a White track with a Dark thumb; off, White Thin Glass with a White thumb.
		const on = section.querySelector<HTMLElement>('[data-case="on"]')!;
		const off = section.querySelector<HTMLElement>('[data-case="off"]')!;
		const style = (root: HTMLElement, selector: string) =>
			getComputedStyle(root.querySelector<HTMLElement>(selector)!).backgroundColor;
		await expect(style(on, '.og-switch-track')).toBe('rgb(255, 255, 255)');
		await expect(style(on, '.og-switch-thumb')).toBe('rgb(33, 37, 43)');
		await expect(sameColor(style(off, '.og-switch-track'), palette.dark['white-thin-glass'])).toBe(
			true
		);
		await expect(style(off, '.og-switch-thumb')).toBe('rgb(255, 255, 255)');

		// Segmented control: a White pill.
		await expect(color('.og-segmented-control-selection', 'backgroundColor')).toBe(
			'rgb(255, 255, 255)'
		);

		// Form groups stay on Background 2, the dark one.
		await expect(
			sameColor(color('.og-form-group-body', 'backgroundColor'), backgroundPalette.dark.acrylic)
		).toBe(true);

		// A menu opened from the dark section is portalled out of it, but stays dark.
		await userEvent.click(section.querySelector<HTMLElement>('[aria-label="More"]')!);
		await waitFor(() => expect(menu()).not.toBeNull());
		await expect(menu()!.closest('[data-og-theme="dark"]')).toBe(menu());
		await expect(
			sameColor(
				getComputedStyle(menu()!.querySelector('.og-menu-surface')!).backgroundColor,
				backgroundPalette.dark.elevated
			)
		).toBe(true);
		await expect(getComputedStyle(menu()!.querySelector('.og-menu-item')!).color).toBe(
			'rgb(255, 255, 255)'
		);
		await userEvent.keyboard('{Escape}');
		await waitFor(() => expect(menu()).toBeNull());

		// So does a dialog; its prominent button is the same as in light mode.
		await userEvent.click(section.querySelector<HTMLElement>('[data-case="dialog"] button')!);
		await waitFor(() => expect(document.querySelector('.og-dialog')).not.toBeNull());
		const dialog = document.querySelector<HTMLElement>('.og-dialog')!;
		await waitFor(() => expect(dialog.getAttribute('data-og-theme')).toBe('dark'));
		await expect(getComputedStyle(dialog.querySelector('.og-modal-title')!).color).toBe(
			'rgb(255, 255, 255)'
		);
		const prominent = dialog.querySelector<HTMLElement>('.og-button[data-appearance="prominent"]')!;
		await expect(getComputedStyle(prominent).color).toBe('rgb(255, 255, 255)');
		await userEvent.keyboard('{Escape}');
		await waitFor(() => expect(document.querySelector('.og-dialog')).toBeNull());
	}}
>
	<TooltipProvider>
		<div class="dark-section" data-og-theme="dark">
			<Text variant="title" as="h2">Dark section</Text>
			<Toolbar aria-label="Formatting">
				<ToolbarGroup>
					<IconButton icon={Placeholder} label="One" />
					<IconButton icon={Placeholder} label="Two" active />
					<ToolbarSeparator />
					<IconButton icon={Pencil} label="Edit" />
					<IconButton icon={Copy} label="Copy" />
				</ToolbarGroup>
				<ToolbarGroup>
					<Menu trigger={more}>
						<MenuItem icon={Pencil} label="Rename" />
						<MenuItem icon={Trash2} label="Delete" colorway="danger" />
					</Menu>
				</ToolbarGroup>
			</Toolbar>
			<div class="row">
				<span data-case="off"><Switch aria-label="Off" /></span>
				<span data-case="on"><Switch checked aria-label="On" /></span>
				<SegmentedControl items={views} bind:value={view.value} aria-label="View" />
			</div>
			<FormGroup title="Notifications">
				<FormField label="Email me">
					<Switch />
				</FormField>
			</FormGroup>
			<span data-case="dialog">
				<Dialog
					title="Delete project"
					description="This removes the project and everything in it."
					confirmLabel="Delete"
					trigger={confirm}
				/>
			</span>
		</div>
	</TooltipProvider>
</Story>

<style>
	.dark-section {
		display: grid;
		justify-items: start;
		gap: 24px;
		max-width: 480px;
		padding: 24px;
		border-radius: 16px;
		background: var(--og-bg-1);
		color: var(--og-color-fg);
	}
	.dark-section > :global(.og-form-group) {
		justify-self: stretch;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 16px;
	}
</style>
