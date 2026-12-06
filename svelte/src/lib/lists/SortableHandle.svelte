<!--
@component
The drag handle for a `<SortableList>` row: a small subtle icon button with a
grip icon. Spread the row snippet's `handle` props on it, which give it its
accessible name and its pointer and keyboard handling:

```svelte
{#snippet row(step, i, handle)}
	<SortableHandle {...handle} />
	…
{/snippet}
```

It shows the grab cursor, and takes no part in touch scrolling, so a drag on a
touch screen moves the row rather than the page. The grip icon can be swapped
with `setOganessonIcons({ grip })`.
-->
<script lang="ts">
	import IconButton from '../buttons/IconButton.svelte';
	import type { ButtonCommonProps } from '../buttons/types.js';
	import { getOganessonIcons } from '../icons/context.js';
	import type { SortableHandleProps } from './sortable.js';

	interface Props
		extends Omit<ButtonCommonProps, keyof SortableHandleProps | 'href'>, SortableHandleProps {
		/** Regular (30px) or small (24px, the default). */
		size?: 'regular' | 'small';
	}

	let { size = 'small', 'aria-label': label, class: className, ...rest }: Props = $props();

	const icons = getOganessonIcons();
</script>

<IconButton
	{...rest}
	icon={icons.grip}
	{label}
	{size}
	tooltip={false}
	class={['og-sortable-handle', className]}
/>

<style>
	:global(.og-button-frame > .og-button.og-sortable-handle) {
		cursor: grab;
		touch-action: none;
	}
</style>
