<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { expect } from 'storybook/test';
	import { Text, squircle } from '#lib';
	import { sameColor } from '../color.js';
	import { backgroundPalette, palette, type ColorMode } from '#lib/tokens.js';

	const { Story } = defineMeta({
		title: 'Foundations/Colors',
		tags: ['autodocs'],
		parameters: {
			docs: {
				description: {
					component:
						'Oganesson colours are opacity-based so surfaces can be layered. Every colour comes in four steps: solid, secondary, thick glass and thin glass, with its own values in light and dark mode. Use them as `var(--og-color-<name>)`, e.g. `var(--og-color-primary-thin-glass)`. Text, icons and glass layers should use the roles `--og-color-fg-*` and `--og-color-inverse-*`, which are Dark and White in light mode and swap in dark mode. The page follows the system’s appearance; set `data-og-theme="light"` or `"dark"` on any element to fix the mode for it and everything inside it.'
				}
			}
		}
	});

	const families = [
		'dark',
		'white',
		'primary',
		'danger',
		'blood-orange',
		'tangerine',
		'corn',
		'sage',
		'cyan',
		'navy',
		'lavender'
	] as const;
	const modes: ColorMode[] = ['light', 'dark'];
	const steps = ['', '-secondary', '-thick-glass', '-thin-glass'] as const;
</script>

{#snippet swatch(name: string, value: string, variable: string)}
	<figure class="swatch">
		<div
			class="chip"
			data-token={name}
			style:background={`var(${variable})`}
			{@attach squircle({
				effects: {
					innerBorder: { width: 1, color: 'var(--og-color-fg-thin-glass)', opacity: 1 }
				}
			})}
		></div>
		<figcaption>
			<Text variant="label" as="span">{name}</Text>
			<Text variant="caption" as="span">{value}</Text>
		</figcaption>
	</figure>
{/snippet}

<Story
	name="Palette"
	play={async ({ canvasElement }) => {
		const light = canvasElement.querySelector<HTMLElement>('[data-og-theme="light"]')!;
		const dark = canvasElement.querySelector<HTMLElement>('[data-og-theme="dark"]')!;
		const chip = (mode: HTMLElement, token: string) =>
			getComputedStyle(mode.querySelector<HTMLElement>(`[data-token="${token}"]`)!).backgroundColor;
		await expect(chip(light, 'primary')).toBe('rgb(81, 85, 239)');
		await expect(chip(dark, 'primary')).toBe('rgb(105, 108, 246)');
		await expect(sameColor(chip(light, 'dark-thin-glass'), palette.light['dark-thin-glass'])).toBe(
			true
		);
		await expect(sameColor(chip(dark, 'bg-elevated'), backgroundPalette.dark.elevated)).toBe(true);
		// The roles swap: the foreground is Dark in light mode and White in dark mode.
		await expect(getComputedStyle(light).color).toBe('rgb(33, 37, 43)');
		await expect(getComputedStyle(dark).color).toBe('rgb(255, 255, 255)');
	}}
>
	<div class="modes">
		{#each modes as mode (mode)}
			<div class="palette" data-og-theme={mode}>
				<Text variant="title" as="h2">{mode === 'light' ? 'Light' : 'Dark'}</Text>
				<section>
					<Text variant="subtitle" as="h3">Backgrounds</Text>
					<div class="row">
						{#each Object.entries(backgroundPalette[mode]) as [name, value] (name)}
							{@render swatch(`bg-${name}`, value, `--og-bg-${name}`)}
						{/each}
					</div>
				</section>
				{#each families as family (family)}
					<section>
						<Text variant="subtitle" as="h3">{family.replace('-', ' ')}</Text>
						<div class="row">
							{#each steps as step (step)}
								{@const name = `${family}${step}` as const}
								{@render swatch(name, palette[mode][name], `--og-color-${name}`)}
							{/each}
						</div>
					</section>
				{/each}
			</div>
		{/each}
	</div>
</Story>

<style>
	.modes {
		display: flex;
		flex-wrap: wrap;
		gap: 16px;
	}
	.palette {
		display: grid;
		align-content: start;
		gap: 24px;
		padding: 24px;
		border-radius: 16px;
		background: var(--og-bg-1);
		color: var(--og-color-fg);
	}
	section {
		display: grid;
		gap: 8px;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 16px;
	}
	.swatch {
		margin: 0;
		display: grid;
		gap: 6px;
		width: 120px;
	}
	.chip {
		height: 64px;
		border-radius: var(--og-radius);
	}
	figcaption {
		display: grid;
		gap: 2px;
	}
</style>
