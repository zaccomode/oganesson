# oganesson-svelte

The Svelte implementation of [Oganesson](https://github.com/zaccomode/oganesson), built on [Bits UI](https://www.bits-ui.com). The design spec in [`/design`](https://github.com/zaccomode/oganesson/tree/main/design) is the source of truth; this package follows it exactly.

> Pre-release. So far: foundations (tokens in light and dark mode, text styles, icons, squircles, interaction surfaces), buttons, the text input, the textarea, the number input, the switch, the segmented control, the select input, menus, forms, toolbars and modals. More components arrive milestone by milestone.

## Using it

```sh
npm install oganesson-svelte @lucide/svelte
```

Requires Svelte 5.32 or later. `@lucide/svelte` is optional: the examples below use it for icons, but `<Icon>` takes any icon component. Importing anything from the package also loads its stylesheet: the design tokens, the self-hosted fonts (Instrument Sans and Geist Mono) and the text styles.

```svelte
<script>
	import { Text, Icon } from 'oganesson-svelte';
	import { Search } from '@lucide/svelte';
</script>

<Text variant="title">Library</Text>
<Icon icon={Search} />
```

To load only the styles (for example in a page with no Oganesson components), import `oganesson-svelte/styles.css`.

### Buttons

```svelte
<script>
	import { Button, IconButton, RowButton, TooltipProvider } from 'oganesson-svelte';
	import { Plus, Trash2, ChevronRight } from '@lucide/svelte';
</script>

<Button appearance="prominent" icon={Plus} onclick={create}>New project</Button>
<Button colorway="danger">Delete</Button>

<TooltipProvider>
	<IconButton icon={Trash2} label="Delete" colorway="danger" />
</TooltipProvider>

<RowButton href="/inbox" secondaryLabel="12" secondaryIcon={ChevronRight}>Inbox</RowButton>
```

Wrap your app in `<TooltipProvider>` so icon-button tooltips share timing: 500ms to appear, then immediately when moving to another button within 500ms.

### Inputs

```svelte
<script>
	import { TextInput, Switch, Select } from 'oganesson-svelte';
	import { Globe, Search } from '@lucide/svelte';
	let query = $state('');
	let notify = $state(false);
	let country = $state('');
	const countries = [
		{ value: 'nz', label: 'New Zealand' },
		{ value: 'au', label: 'Australia' }
	];
</script>

<TextInput bind:value={query} icon={Search} placeholder="Search items..." aria-label="Search" />

<label for="notify">Notifications</label>
<Switch id="notify" bind:checked={notify} />

<Select
	bind:value={country}
	items={countries}
	icon={Globe}
	placeholder="Choose a country..."
	aria-label="Country"
/>
```

`<Select>` shows up to `maxItems` (5) options before scrolling, or set `maxHeight` in pixels. The menu opens on `side` (`bottom` by default) and flips when there's less than `minHeight` (140px) of room. Add `typeahead` to let people type to filter the options. Add `allowEmpty` to put a "None" option at the top that clears the value back to `''` (rename it with `emptyOptionLabel`).

```svelte
<Textarea
	bind:value={notes}
	height={80}
	resize="vertical"
	minHeight={80}
	maxHeight={240}
	placeholder="Write something longer..."
	aria-label="Notes"
/>
```

`<Textarea>` doesn't resize by default. Set `resize` to `vertical`, `horizontal` or `both`, with a minimum and maximum size (`minHeight`/`maxHeight`, `minWidth`/`maxWidth`) for each direction it resizes in. Give it a starting `height` in px (required, usually about 80). It starts as wide as its container unless you set `width`. Inside a `<FormField>` it puts the label above and takes the full width.

```svelte
<NumberInput
	bind:value={guests}
	min={1}
	max={9999}
	nudge
	width={140}
	placeholder="0,000..."
	aria-label="Guests"
/>
```

`<NumberInput>` needs a `min`, a `max` and a fixed `width` in px. Its `value` is a number, or `null` when empty. It accepts whole numbers unless you set `decimals` (the most decimal places allowed). The value shows with digit grouping, in the browser's locale unless you set `locale`, and is rounded and kept within its limits when the input loses focus or Enter is pressed. `nudge` adds − and + controls that move it by `step` (1 by default); the arrow keys always do, Page Up and Page Down move ten steps, and Home and End jump to the limits. Give it a `name` and forms receive the plain number.

```svelte
<SegmentedControl
	bind:value={view}
	items={[
		{ value: 'day', label: 'Day' },
		{ value: 'week', label: 'Week' },
		{ value: 'month', label: 'Month' }
	]}
	aria-label="View"
/>
```

`<SegmentedControl>` picks one of two to five short options. Segments share the width equally, sized to the longest label; give it a width through `class` or `style` to stretch it. It's a radio group: one tab stop, with the arrow keys moving and selecting. Inside a `<FormField>` the field's label names it.

### Motion

```svelte
<Text variant="label"><TextTransition text={saving ? 'Saving…' : 'Saved'} /></Text>
<TextTransition text={count.toLocaleString()} by="character" direction="down" />
```

`<TextTransition>` animates text that changes: the old text blurs, fades and lifts away as the new text sharpens and fades in from below, word by word (`by="word"`, the default) or character by character (`by="character"`, best for numbers). Words or characters at the start that haven't changed stay still. `direction="down"` reverses the travel, for values that go down. It doesn't animate when it first shows or when it's removed unless you set `animateIn` or `animateOut`. Screen readers read the whole text; add `aria-live` to announce changes. Timing comes from the `--og-duration-text-*`, `--og-ease-text-*`, `--og-stagger-text-*` and `--og-shift-text` tokens (see _Animations.md — Text Motion_).

### Forms

```svelte
<script>
	import {
		Form,
		FormGroup,
		FormField,
		TextInput,
		Switch,
		Select,
		RowButton
	} from 'oganesson-svelte';
	let name = $state('');
	let reminders = $state(true);
</script>

<Form onsubmit={save}>
	<FormGroup>
		<FormField label="Name" required>
			<TextInput bind:value={name} placeholder="Jane Doe..." />
		</FormField>
	</FormGroup>
	<FormGroup title="Notifications">
		<FormField label="Reminders" description="A nudge before each event.">
			<Switch bind:checked={reminders} />
		</FormField>
	</FormGroup>
	<FormGroup>
		<RowButton type="submit">Save</RowButton>
	</FormGroup>
</Form>
```

`<FormField>` wires its label (and description, via `aria-describedby`) to the Oganesson input inside it, and passes `required` on. Labels sit beside the input and move above it when the field is narrower than 400px. For any other control, take the wiring props from the children snippet:

```svelte
<FormField label="Colour">
	{#snippet children(props)}<input type="color" {...props} />{/snippet}
</FormField>
```

Give either every field in a form an `icon` or none, and don't give an input its own icon inside a field that has one; both log a warning in development.

Wrap a field that only applies some of the time in `<Reveal when={…}>`, directly after the field it depends on. It animates in and out with the reveal motion, and the rest of the form slides to make room:

```svelte
<FormGroup>
	<FormField label="Use a nickname"><Switch bind:checked={useNickname} /></FormField>
	<Reveal when={useNickname}>
		<FormField label="Nickname"><TextInput bind:value={nickname} /></FormField>
	</Reveal>
</FormGroup>
```

`<Reveal>` works anywhere, not only in forms. For your own wrapper element, use the transition directly: `in:reveal out:reveal` (`import { reveal } from 'oganesson-svelte'`).

For content that appears within a row, such as an icon before a label, pass `axis="x"` (or `in:reveal={{ axis: 'x' }} out:reveal={{ axis: 'x' }}`): it opens the content's width and the row's column gap instead. Give a drop shadow room past the motion's clip with `clipMargin`.

### Sortable lists

```svelte
<script>
	import { FormGroup, SortableList, SortableHandle, Text } from 'oganesson-svelte';
</script>

<FormGroup title="Method">
	<SortableList bind:items={steps} label={(step, i) => `Move step ${i + 1}`}>
		{#snippet row(step, i, handle)}
			<SortableHandle {...handle} />
			<Text as="span">{step.text}</Text>
		{/snippet}
	</SortableList>
</FormGroup>
```

Each item needs a unique, stable `key`. Spread the `row` snippet's `handle` on a `<SortableHandle>` (or your own button): people drag it to reorder, or focus it and press Up or Down. The row's content sits in a row 8px apart. The dragged row lifts onto acrylic and follows the pointer while the others slide out of its way; `onreorder(from, to)` fires after each move. Rows are separated like a form group's items, and inside a `<FormGroup>` the group lets a lifted row's edges and shadow show.

### Menus

```svelte
<script>
	import { Menu, MenuItem, IconButton } from 'oganesson-svelte';
	import { Ellipsis, Pencil, Trash2 } from '@lucide/svelte';
</script>

<Menu>
	{#snippet trigger({ props, open })}
		<IconButton {...props} active={open} icon={Ellipsis} label="More" tooltip={false} />
	{/snippet}
	<MenuItem icon={Pencil} label="Rename" onSelect={rename} />
	<MenuItem icon={Trash2} label="Delete" colorway="danger" onSelect={remove} />
</Menu>
```

Spread the trigger snippet's `props` onto any button; pass `active={open}` so it looks active while the menu shows. The menu opens below the trigger, right-aligned, 200px wide; set `side` (`top`, `right`, `bottom`, `left`) and `align` (`start`, `center`, `end`) to move it, and it repositions itself to stay in view. Items take a `colorway`, a `secondaryLabel` or `secondaryIcon`, `disabled` or `href`. Keep menus to 6 items; development builds warn above that.

### Toolbars

```svelte
<script>
	import {
		Toolbar,
		ToolbarGroup,
		ToolbarSeparator,
		ScrollEdgeEffect,
		IconButton
	} from 'oganesson-svelte';
	import { Bold, Italic, Link } from '@lucide/svelte';
</script>

<div style="overflow: auto">
	<ScrollEdgeEffect edge="top">
		<Toolbar aria-label="Formatting">
			<ToolbarGroup>
				<IconButton icon={Bold} label="Bold" />
				<IconButton icon={Italic} label="Italic" />
				<ToolbarSeparator />
				<IconButton icon={Link} label="Link" />
			</ToolbarGroup>
		</Toolbar>
	</ScrollEdgeEffect>
	…content…
</div>
```

A toolbar holds one or more `<ToolbarGroup>`s (the acrylic containers, 4px apart); `<ToolbarSeparator>` splits a group into sections. Set `size="large"` to emphasise the controls, and `fill` on a group to stretch it across the room left (for example around a `<Select>`). Buttons and menu triggers inside share one tab stop and the arrow keys move between them; inputs keep their own tab stops.

`<ScrollEdgeEffect>` pins its toolbars to the `top` (default) or `bottom` edge of the scroll container with `position: sticky`, over a progressive blur and gradient. Make it a direct child of the scrolling element: first for the top, last for the bottom. Its children sit in a row, 8px apart and 16px in; give a title `flex: 1` to push toolbars to either end. Set `pinned={false}` to position it yourself. Use it only under toolbars.

### Modals

```svelte
<script>
	import { Dialog, Sheet, Form, Button } from 'oganesson-svelte';
	import { Trash2 } from '@lucide/svelte';
	let editing = $state(false);
</script>

<Dialog
	title="Confirm account deletion"
	description="Your projects and settings will be removed. This can't be undone."
	confirmLabel="Delete"
	confirmIcon={Trash2}
	onConfirm={deleteAccount}
>
	{#snippet trigger({ props })}
		<Button {...props} colorway="danger">Delete account</Button>
	{/snippet}
</Dialog>

<Sheet title="New event" width={470} height={540} bind:open={editing}>
	<Form id="new-event" onsubmit={save}>…</Form>
	{#snippet tertiaryAction({ close })}
		<Button onclick={close}>Cancel</Button>
	{/snippet}
	{#snippet primaryAction()}
		<Button appearance="prominent" type="submit" form="new-event">Save</Button>
	{/snippet}
</Sheet>
```

Open a modal from its `trigger` snippet or by binding `open`. A `<Dialog>` is a short alert or confirmation: cancel on the left (`cancelLabel`, or `false` for none) has focus when it opens, and the prominent confirm on the right fires `onConfirm` (return `false` to stay open). A `<Sheet>` has a fixed `width` and `height`; its content scrolls beneath the header and footer and it keeps 16px clear of a smaller viewport. Its footer takes up to three snippets, `tertiaryAction` (far left), `secondaryAction` and `primaryAction` (far right), each given a `close` function; leave them out for static content. Pressing the background, Escape or the close button closes either as a cancellation and fires `onCancel`. Set `closeOnBackgroundPress={false}` to stop that; Escape follows it unless you set `closeOnEscape`.

### Tokens

Every token is a CSS custom property, e.g. `var(--og-color-primary-thin-glass)`, `var(--og-radius)`, `var(--og-ease-out)`. The same values are available in script as `import { tokens } from 'oganesson-svelte'`.

### Dark mode

Oganesson follows the system's light or dark appearance. To fix the mode, for example from a Light / Dark / System setting, set `data-og-theme="light"` or `"dark"` on `<html>`; set it on any other element to fix the mode for just that part of the page. Menus, tooltips, selects and modals take the mode of the control that opened them, even though they're portalled to the end of the page. See _design/Core/Colors.md — Dark Mode_.

Colour tokens hold the active mode's values. For text, icons and glass layers in your own components, use the roles `--og-color-fg`, `--og-color-fg-secondary`, `--og-color-fg-thick-glass` and `--og-color-fg-thin-glass` (and `--og-color-inverse-*`): they're Dark and White in light mode and swap in dark mode, whereas `--og-color-dark-*` and `--og-color-white-*` stay dark and white. Backgrounds are `--og-bg-1` (the page), `--og-bg-acrylic` (Background 2, for surfaces that aren't elevated) and `--og-bg-elevated` (Background 3, for elevated ones). In script, `tokens.palette` and `tokens.backgroundPalette` have both modes.

### Icons

`<Icon>` accepts any Svelte icon component (Lucide, Phosphor, Tabler, …) or raw SVG, and sizes and colours it to fit: `--og-icon-size` (16px by default) and the surrounding text colour. To replace the icons Oganesson draws itself, call `setOganessonIcons({ close: MyX })` in your root layout (`chevronDown`, `chevronRight`, `chevronsUpDown`, `check`, `close`, `grip`, `minus` and `plus`).

### Squircles

`{@attach squircle()}` gives any element with a CSS `border-radius` smooth corners. Because the corners are made with `clip-path`, draw borders and shadows on those elements through the `effects` option rather than CSS.

## Developing

Working on the package needs Node 24.22 or later in the 24 line, or 26.9 or later, because `@sveltejs/package` does; `npm install` fails on other versions. Apps that use it only need Node 24.

```sh
npm install
npm run storybook     # docs and playground on http://localhost:6006
npm test              # unit tests and every story as a browser test (Playwright)
npm run check         # svelte-check
npm run lint          # prettier and eslint
npm run build         # build dist/ and run publint
```

- Library code lives in `src/lib`; stories in `src/stories`.
- Stories double as tests: each story renders in Chromium, runs its `play` function and is checked with axe.
- `src/lib/styles/tokens.css` is the source of truth for tokens; `src/lib/tokens.ts` mirrors it and a unit test keeps them in step.

## Releasing

Bump `version` in `package.json` (`npm version 0.2.0 --no-git-tag-version`) in a pull request. Merging it tags the release, builds it and leaves a draft GitHub release; publishing the draft puts it on npm. See [RELEASING.md](https://github.com/zaccomode/oganesson/blob/main/svelte/RELEASING.md).
