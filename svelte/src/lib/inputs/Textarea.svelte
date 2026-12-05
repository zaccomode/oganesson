<!--
@component
A multi-line text input for longer, unformatted text (design/Inputs/Inputs.md:
Textareas).

It shares the text input's styles: **default** sits on thin glass, **subtle**
has no background. While focused it shows the focus line (Focus & State.md).

Choose which way people can resize it with `resize` (`none` by default). A
resizable textarea needs a minimum and maximum size in each direction it
resizes, and draws a resize indicator in its bottom-right corner.

Inside a `<FormField>` it takes the field's full width, with the label above.
Where its placeholder or content already explains it, place it straight in the
`<FormGroup>` without a field and give it an `aria-label`.

```svelte
<Textarea bind:value={notes} height={80} placeholder="Write something longer..." aria-label="Notes" />
<Textarea height={80} resize="vertical" minHeight={80} maxHeight={240} aria-label="Bio" />
```
-->
<script lang="ts">
	import { DEV } from 'esm-env';
	import type { HTMLTextareaAttributes } from 'svelte/elements';
	import FocusRing from '../internal/FocusRing.svelte';
	import { squircle } from '../internal/squircle.svelte.js';
	import { connectFormField, joinIds } from '../forms/context.js';

	/** Size limits in px. Each direction the textarea resizes in needs both. */
	type ResizeProps =
		| {
				/** Which directions people can resize the textarea in. Default `none`. */
				resize?: 'none';
				minWidth?: number;
				maxWidth?: number;
				minHeight?: number;
				maxHeight?: number;
		  }
		| {
				resize: 'vertical';
				minWidth?: number;
				maxWidth?: number;
				minHeight: number;
				maxHeight: number;
		  }
		| {
				resize: 'horizontal';
				minWidth: number;
				maxWidth: number;
				minHeight?: number;
				maxHeight?: number;
		  }
		| {
				resize: 'both';
				minWidth: number;
				maxWidth: number;
				minHeight: number;
				maxHeight: number;
		  };

	type Props = Omit<HTMLTextareaAttributes, 'value' | 'children'> &
		ResizeProps & {
			value?: string | null;
			/** Default (thin glass background) or subtle (no background). */
			appearance?: 'default' | 'subtle';
			/** Starting height in px, typically about 80 (Inputs.md). Required. */
			height: number;
			/** Starting width in px. Fills its container by default. */
			width?: number;
			/** The `<textarea>` element. */
			ref?: HTMLTextAreaElement | null;
		};

	let {
		value = $bindable(''),
		appearance = 'default',
		resize = 'none',
		minWidth,
		maxWidth,
		minHeight,
		maxHeight,
		height: startHeight,
		width: startWidth,
		disabled = false,
		ref = $bindable(null),
		id,
		required,
		'aria-describedby': describedBy,
		class: className,
		...rest
	}: Props = $props();

	// Inside a <FormField>, take its id, description and required state, and
	// span the field's full width (Inputs.md).
	const field = connectFormField('Textarea', { id: () => id ?? undefined, full: true });

	const resizesX = $derived(resize === 'horizontal' || resize === 'both');
	const resizesY = $derived(resize === 'vertical' || resize === 'both');

	if (DEV) {
		$effect(() => {
			if (
				(resizesY && (minHeight === undefined || maxHeight === undefined)) ||
				(resizesX && (minWidth === undefined || maxWidth === undefined))
			) {
				console.warn(
					'[oganesson] A resizable <Textarea> needs a minimum and maximum size in each direction it resizes (Inputs.md).'
				);
			}
		});
	}

	// The size people have dragged it to; until then, the starting size.
	let dragged = $state<{ width?: number; height?: number }>({});
	const boxWidth = $derived(dragged.width ?? startWidth);
	const boxHeight = $derived(dragged.height ?? startHeight);

	let box = $state<HTMLDivElement | null>(null);
	let width = $state(0);
	let height = $state(0);

	/** Clicking the padding focuses the textarea, like clicking a native field. */
	function focusTextarea(event: PointerEvent) {
		if (disabled || event.target === ref) return;
		event.preventDefault();
		ref?.focus();
	}

	const clamp = (n: number, min = 0, max = Infinity) => Math.min(Math.max(n, min), max);

	let drag: { x: number; y: number; width: number; height: number; pointer: number } | null = null;

	function startResize(event: PointerEvent) {
		if (disabled || !box || !event.isPrimary || event.button !== 0) return;
		// Don't select text or move focus while dragging.
		event.preventDefault();
		event.stopPropagation();
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		drag = {
			x: event.clientX,
			y: event.clientY,
			width: box.offsetWidth,
			height: box.offsetHeight,
			pointer: event.pointerId
		};
	}

	function moveResize(event: PointerEvent) {
		if (!drag || event.pointerId !== drag.pointer) return;
		dragged = {
			width: resizesX
				? clamp(drag.width + event.clientX - drag.x, minWidth, maxWidth)
				: dragged.width,
			height: resizesY
				? clamp(drag.height + event.clientY - drag.y, minHeight, maxHeight)
				: dragged.height
		};
	}

	function endResize(event: PointerEvent) {
		if (drag?.pointer === event.pointerId) drag = null;
	}

	const px = (n: number | undefined) => (n === undefined ? undefined : `${n}px`);
</script>

<div class={['og-textarea', className]} data-appearance={appearance}>
	<div
		bind:this={box}
		class="og-textarea-box"
		style:width={px(boxWidth)}
		style:height={px(boxHeight)}
		style:min-width={px(minWidth)}
		style:max-width={px(maxWidth)}
		style:min-height={px(minHeight)}
		style:max-height={px(maxHeight)}
		bind:clientWidth={width}
		bind:clientHeight={height}
	>
		<!-- Pointer-only convenience: forwards clicks on the padding to the textarea,
		     which keyboard users reach directly. -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="og-textarea-field og-surface"
			data-disabled={disabled ? '' : undefined}
			onpointerdown={focusTextarea}
			{@attach squircle()}
		>
			<textarea
				bind:this={ref}
				bind:value
				{disabled}
				id={field?.inputId ?? id}
				required={required ?? (field?.required || undefined)}
				aria-describedby={joinIds(field?.descriptionId, describedBy)}
				class="og-label"
				{...rest}></textarea>
			{#if resize !== 'none' && !disabled}
				<!-- Pointer-only, like the browser's own resize handle. -->
				<div
					class="og-textarea-resize"
					data-resize={resize}
					aria-hidden="true"
					onpointerdown={startResize}
					onpointermove={moveResize}
					onpointerup={endResize}
					onpointercancel={endResize}
				>
					<svg width="12" height="12" viewBox="0 0 12 12">
						<path d="M10.5 4 4 10.5M10.5 7.5l-3 3" />
					</svg>
				</div>
			{/if}
		</div>
		<FocusRing {width} {height} radius={8} />
	</div>
</div>

<style>
	.og-textarea {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.og-textarea-box {
		position: relative;
		box-sizing: border-box;
		display: flex;
		max-width: 100%;
	}

	.og-textarea-box:focus-within > :global(.og-focus-ring) {
		opacity: 1;
		transition-duration: 0s;
	}

	.og-textarea-field {
		box-sizing: border-box;
		display: flex;
		flex: 1;
		min-width: 0;
		color: var(--og-color-dark);
		cursor: text;
		/* No press layer: clicking into a field focuses it, which the focus
		   indicator already shows (Inputs.md). */
		--og-surface-press: transparent;
	}

	/* Standard input states (Inputs.md): the default style doesn't change on
	   hover; the subtle style takes thin glass while hovered or focused. */
	.og-textarea[data-appearance='default'] .og-textarea-field {
		--og-surface-bg: var(--og-color-dark-thin-glass);
		--og-surface-hover: transparent;
	}

	.og-textarea[data-appearance='subtle'] .og-textarea-field {
		--og-surface-hover: var(--og-color-dark-thin-glass);
	}

	.og-textarea[data-appearance='subtle'] .og-textarea-box:focus-within .og-textarea-field {
		--og-surface-bg: var(--og-color-dark-thin-glass);
	}

	.og-textarea-field[data-disabled] {
		color: var(--og-color-dark-secondary);
		cursor: default;
	}

	/* The padding lives on the textarea, so its text scrolls under it and the
	   scrollbar sits at the field's edge. */
	textarea {
		box-sizing: border-box;
		flex: 1;
		min-width: 0;
		margin: 0;
		padding: 8px;
		border: 0;
		background: none;
		color: inherit;
		font-family: var(--og-font-sans);
		outline: none;
		resize: none;
		appearance: none;
	}

	textarea::placeholder {
		color: var(--og-color-dark-secondary);
		opacity: 1;
	}

	textarea:disabled {
		color: inherit;
		-webkit-text-fill-color: currentColor;
	}

	/* Inputs-Textarea.sketchframe: a 12px indicator, 4px in from the bottom-right. */
	.og-textarea-field > .og-textarea-resize {
		position: absolute;
		right: 4px;
		bottom: 4px;
		width: 12px;
		height: 12px;
		touch-action: none;
	}

	/* A larger target than the 12px drawing. */
	.og-textarea-resize::before {
		content: '';
		position: absolute;
		inset: -4px;
	}

	.og-textarea-resize[data-resize='vertical'] {
		cursor: ns-resize;
	}

	.og-textarea-resize[data-resize='horizontal'] {
		cursor: ew-resize;
	}

	.og-textarea-resize[data-resize='both'] {
		cursor: nwse-resize;
	}

	.og-textarea-resize svg {
		display: block;
	}

	.og-textarea-resize path {
		fill: none;
		stroke: var(--og-color-dark-secondary);
		stroke-width: 1;
		stroke-linecap: round;
	}
</style>
