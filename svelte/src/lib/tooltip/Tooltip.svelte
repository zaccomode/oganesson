<!--
@component
An Oganesson tooltip (Buttons-Icon Button and Tooltip Explorations
sketchframes): an Acrylic pill 2px from its trigger, above by default and
flipping when there isn't room. It holds subtitle text and can carry a 12px
icon on either side. It opens and closes with the menu motion, rising up out
of its trigger when above it and dropping down when below.

Render the trigger through the `trigger` snippet and spread `props` onto it:

```svelte
<Tooltip text="Delete">
	{#snippet trigger(props)}<button {...props}>…</button>{/snippet}
</Tooltip>

<Tooltip text="Synced" icon={Check} iconPosition="right">…</Tooltip>
```
-->
<script lang="ts">
	import { Tooltip } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import type { ButtonColorway, IconComponent } from '../buttons/types.js';
	import Icon from '../icons/Icon.svelte';
	import { followTheme } from '../internal/theme.svelte.js';
	import { hasTooltipProvider, TOOLTIP_DELAY, TOOLTIP_SKIP_DELAY } from './context.js';

	interface Props {
		text: string;
		/** Preferred side; flips automatically when there isn't room. */
		side?: 'top' | 'bottom';
		/** Open immediately instead of after the hover delay. */
		instant?: boolean;
		disabled?: boolean;
		/** Text colour follows the trigger's colourway. */
		colorway?: ButtonColorway;
		/** Optional icon beside the text. */
		icon?: IconComponent;
		iconPosition?: 'left' | 'right';
		trigger: Snippet<[Record<string, unknown>]>;
	}

	let {
		text,
		side = 'top',
		instant = false,
		disabled = false,
		colorway,
		icon,
		iconPosition = 'left',
		trigger
	}: Props = $props();

	const standalone = !hasTooltipProvider();
	const uid = $props.id();
	const triggerId = `og-tooltip-trigger-${uid}`;
</script>

{#snippet root()}
	<!-- Only keyboard focus opens the tooltip. A button that opens a menu or modal gets
	     focus back when it closes, and a tooltip opened by that focus would stay until
	     the user clicked elsewhere. -->
	<Tooltip.Root delayDuration={instant ? 0 : undefined} {disabled} ignoreNonKeyboardFocus>
		<Tooltip.Trigger id={triggerId}>
			{#snippet child({ props })}
				{@render trigger(props)}
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Portal>
			<Tooltip.Content
				{side}
				sideOffset={2}
				collisionPadding={8}
				class="og-tooltip og-subtitle"
				data-colorway={colorway ?? 'dark'}
				data-icon={icon ? iconPosition : undefined}
				{@attach followTheme(() => document.getElementById(triggerId))}
			>
				<!-- The acrylic surface, which fades and blurs; the outer element moves,
				     scales and holds the shadow (Animations.md — Menu Motion). -->
				<span class="og-tooltip-surface">
					{#if icon && iconPosition === 'left'}<Icon {icon} />{/if}
					{text}
					{#if icon && iconPosition === 'right'}<Icon {icon} />{/if}
				</span>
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
		border-radius: 999px;
		box-shadow: var(--og-shadow-elevated);
		pointer-events: none;
		/* Grows out of the edge facing the trigger, centred along it, and travels
		   towards the trigger as it opens. The open state's transition runs on
		   entrance. */
		transform-origin: bottom center;
		transition:
			scale var(--og-duration-menu-in) var(--og-ease-menu-in),
			translate var(--og-duration-menu-in) var(--og-ease-menu-in),
			box-shadow var(--og-duration-menu-in) var(--og-ease-menu-in);
	}

	:global(.og-tooltip[data-side='bottom']) {
		transform-origin: top center;
	}

	.og-tooltip-surface {
		display: flex;
		align-items: center;
		gap: 2px;
		padding: 2px 6px;
		border-radius: inherit;
		background: var(--og-bg-elevated);
		-webkit-backdrop-filter: blur(var(--og-blur-menu));
		backdrop-filter: blur(var(--og-blur-menu));
		box-shadow: var(--og-acrylic-highlight);
		white-space: nowrap;
		transition:
			opacity var(--og-duration-menu-in) var(--og-ease-menu-in),
			filter var(--og-duration-menu-in) var(--og-ease-menu-in);
	}

	/*
	 * Menu motion (Animations.md): grows from 95% and sharpens from a 4px blur
	 * while fading in; the reverse on close. It also starts 4px nearer the
	 * trigger, so above it rises up out of the trigger and below it drops down.
	 * The fade and blur run on the surface, never on this element, which would
	 * isolate the surface's backdrop blur.
	 */
	:global(.og-tooltip[data-starting-style]),
	:global(.og-tooltip[data-ending-style]) {
		scale: 0.95;
		translate: 0 4px;
		box-shadow: none;
	}

	:global(.og-tooltip[data-side='bottom'][data-starting-style]),
	:global(.og-tooltip[data-side='bottom'][data-ending-style]) {
		translate: 0 -4px;
	}

	:global(.og-tooltip[data-starting-style]) > .og-tooltip-surface,
	:global(.og-tooltip[data-ending-style]) > .og-tooltip-surface {
		opacity: 0;
		filter: blur(4px);
	}

	/* Bits UI applies this while closing, so its transition runs on exit. */
	:global(.og-tooltip[data-ending-style]),
	:global(.og-tooltip[data-ending-style]) > .og-tooltip-surface {
		transition-duration: var(--og-duration-menu-out);
		transition-timing-function: var(--og-ease-menu-out);
	}

	/* Tooltip Explorations: the icon side is 4px from the edge, the text side 6px. */
	:global(.og-tooltip[data-icon='left']) > .og-tooltip-surface {
		padding-left: 4px;
	}

	:global(.og-tooltip[data-icon='right']) > .og-tooltip-surface {
		padding-right: 4px;
	}

	:global(.og-tooltip[data-colorway='dark']) {
		color: var(--og-color-fg-secondary);
	}

	:global(.og-tooltip[data-colorway='primary']) {
		color: var(--og-color-primary-secondary);
	}

	:global(.og-tooltip[data-colorway='danger']) {
		color: var(--og-color-danger-secondary);
	}
</style>
