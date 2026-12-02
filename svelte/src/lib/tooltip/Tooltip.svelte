<!--
@component
An Oganesson tooltip (Buttons-Icon Button and Tooltip Explorations
sketchframes): an Acrylic pill 2px from its trigger, above by default and
flipping when there isn't room. The regular size holds caption text; the large
size holds subtitle text and can carry a 12px icon on either side.

Render the trigger through the `trigger` snippet and spread `props` onto it:

```svelte
<Tooltip text="Delete">
	{#snippet trigger(props)}<button {...props}>…</button>{/snippet}
</Tooltip>

<Tooltip text="Synced" size="large" icon={Check} iconPosition="right">…</Tooltip>
```
-->
<script lang="ts">
	import { Tooltip } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import type { ButtonColorway, IconComponent } from '../buttons/types.js';
	import Icon from '../icons/Icon.svelte';
	import { hasTooltipProvider, TOOLTIP_DELAY, TOOLTIP_SKIP_DELAY } from './context.js';

	interface BaseProps {
		text: string;
		/** Preferred side; flips automatically when there isn't room. */
		side?: 'top' | 'bottom';
		/** Open immediately instead of after the hover delay. */
		instant?: boolean;
		disabled?: boolean;
		/** Text colour follows the trigger's colourway. */
		colorway?: ButtonColorway;
		trigger: Snippet<[Record<string, unknown>]>;
	}

	/** Caption text. Icons are only designed for the large size. */
	interface RegularProps extends BaseProps {
		size?: 'regular';
		icon?: never;
		iconPosition?: never;
	}

	/** Subtitle text, with an optional icon. */
	interface LargeProps extends BaseProps {
		size: 'large';
		icon?: IconComponent;
		iconPosition?: 'left' | 'right';
	}

	type Props = RegularProps | LargeProps;

	let {
		text,
		side = 'top',
		instant = false,
		disabled = false,
		colorway,
		size = 'regular',
		icon,
		iconPosition = 'left',
		trigger
	}: Props = $props();

	const standalone = !hasTooltipProvider();
</script>

{#snippet root()}
	<!-- Only keyboard focus opens the tooltip. A button that opens a menu or modal gets
	     focus back when it closes, and a tooltip opened by that focus would stay until
	     the user clicked elsewhere. -->
	<Tooltip.Root delayDuration={instant ? 0 : undefined} {disabled} ignoreNonKeyboardFocus>
		<Tooltip.Trigger>
			{#snippet child({ props })}
				{@render trigger(props)}
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Portal>
			<Tooltip.Content
				{side}
				sideOffset={2}
				collisionPadding={8}
				class={['og-tooltip', size === 'large' ? 'og-subtitle' : 'og-caption']}
				data-colorway={colorway ?? 'dark'}
				data-size={size}
				data-icon={icon ? iconPosition : undefined}
			>
				{#if icon && iconPosition === 'left'}<Icon {icon} />{/if}
				{text}
				{#if icon && iconPosition === 'right'}<Icon {icon} />{/if}
			</Tooltip.Content>
		</Tooltip.Portal>
	</Tooltip.Root>
{/snippet}

{#if standalone}
	<Tooltip.Provider
		delayDuration={TOOLTIP_DELAY}
		skipDelayDuration={TOOLTIP_SKIP_DELAY}
		disableHoverableContent
	>
		{@render root()}
	</Tooltip.Provider>
{:else}
	{@render root()}
{/if}

<style>
	/* Content is portalled out of this component, hence :global. */
	:global(.og-tooltip) {
		--og-icon-size: 12px;
		z-index: 1000;
		display: flex;
		align-items: center;
		gap: 2px;
		padding: 2px 6px;
		border-radius: 999px;
		background: var(--og-bg-acrylic);
		-webkit-backdrop-filter: blur(var(--og-blur-menu));
		backdrop-filter: blur(var(--og-blur-menu));
		box-shadow: var(--og-shadow-elevated), var(--og-acrylic-highlight);
		white-space: nowrap;
		pointer-events: none;
	}

	/* Tooltip Explorations: the icon side is 4px from the edge, the text side 6px. */
	:global(.og-tooltip[data-icon='left']) {
		padding-left: 4px;
	}

	:global(.og-tooltip[data-icon='right']) {
		padding-right: 4px;
	}

	:global(.og-tooltip[data-colorway='dark']) {
		color: var(--og-color-dark-secondary);
	}

	:global(.og-tooltip[data-colorway='primary']) {
		color: var(--og-color-primary-secondary);
	}

	:global(.og-tooltip[data-colorway='danger']) {
		color: var(--og-color-danger-secondary);
	}
</style>
