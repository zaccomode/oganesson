# Inputs

Inputs are a wide collection of fields used to collect data from users or control app functionality. Inputs can be used by themselves, or assembled into forms. Inputs come in a variety of shaes and sizes, each with particular purposes and recommended uses.

## Standard Inputs

Standard inputs are those that fit into a standard rectangular control, such as text inputs, selects, color wells, etc. Most standard inputs share common shape, size and interaction methods. Unless otherwise defined by the input's spec, this is the default behavior for all standard inputs.

Standard inputs have two styles:

1. **Default:** with a thin glass background, this displays the focusable area of the input to the user and should be used in most circumstances.
2. **Subtle:** contains no background, and should only be used in situations where the input itself is contained, such as within a toolbar.

Standard inputs can optionally contain an icon to the left of the text, placed as in _Inputs-Text Input.sketchframe_. Icons are best used to explain the field's purpose when it stands on its own (e.g. a search input), and are largely unnecessary if the field has a text label. Icons should be clear and explanatory. A group of fields should generally avoid re-using an icon.

Standard inputs may contain placeholder content, which should always be a short description followed by ellipsis (...). Where the field has a visible label near it, the placeholder should be an example value (e.g. a name field with "John Doe"). Where the field has no visible label, the placeholder should indicate an action (e.g. a search field should use "Search items...").

### Standard Input States

_See also: Focus & State Explorations.sketchframe_

1. **Active:** while focused, a standard input shows the focus indicator (see _Focus & State.md_). Subtle inputs show the focus indicator and the glass background of the subtle inputs. The icon switches from the secondary color to the solid Dark foreground.
2. **Hover:** standard inputs with the default style do not display any difference on hover, apart from changing the user's cursor to show the input's type. Subtle-styled inputs will gain a glass background on hover as well as the cursor change.
3. **Disabled:** the text and icon are drawn in the secondary color, and the input doesn't respond to hover or press. Its background is unchanged.

Placeholder text and the resting icon use Dark Secondary; entered text uses Dark. Clicking anywhere in the input, including its padding and icon, focuses it.

---

### Text Inputs

_See also: Inputs-Text Input.sketchframe_

Text inputs are the simplest of the inputs, designed to collect free-text content from users. They're best used in situations that require short, single-line answers; longer answers may be best placed in a textarea, or broken out into separate atomic fields.

### Textareas

_See also: Inputs-Textarea.sketchframe_

Textareas are used to collect longer-form unformatted text from users.

Textareas can be resized vertically and/or horizontally; developers can choose which directions the input can be resized (if at all). If resizable, the developer must specify a minimum and maxium size in the resizing dimension(s). The developer must specify a starting height for a textarea, typically the height shown in _Inputs-Textarea.sketchframe_.

When used in a form, a textarea should always take up the full width of the form group. Where a textarea's content or placeholder is explanatory of its purpose, it does not need to include a label.

Textareas do not display an icon. The text scrolls within the field once it overflows.

A resizable textarea draws a resize indicator in its bottom-right corner, as in the Sketchframe. Dragging it resizes the textarea in its allowed directions, within the developer's minimum and maximum sizes. A textarea that can't be resized, or is disabled, has no indicator.

In a form field, the label and description sit above the textarea at every width, and the textarea spans the field's full width (see _Forms.md — Fields_).

### Number Inputs

_See also: Inputs-Number Input.sketchframe_

Number inputs are used to collect numerical data from users. Every number input should define a minimum and maximum value. Each should also define whether it allows decimal numbers, and if it does, the maximum precision it allows.

Number inputs should always use a pre-defined fixed width. It should provide enough room for a user to enter the maximum reasonable amount without it wrapping, but not so much that there is excess unused space.

Number inputs may also contain nudge controls to allow users to bump the value in the field up or down by a predefined amount. Nudge controls should only be displayed if it makes sense, and the amount the controls nudge by should make sense to the user as well.

Placeholders in number inputs should always be the "recommended" number of digits in zeros, followed by ellipsis (e.g. 0,000...). They should never contain text placeholder.

#### Number Input Behavior

The value is shown with the locale's digit grouping (e.g. 1,234). While someone types, the field shows exactly what they typed; when it loses focus or they press Enter, the text is read as a number, rounded to the allowed precision and kept within the minimum and maximum, then shown formatted again. Text that isn't a number puts the last value back, and an empty field has no value. Grouping separators (and spaces) are only accepted where the locale places them (or every three digits), so a misplaced one, such as "2,50" in a locale that groups with commas, counts as not a number rather than being read as 250. A "." typed as the decimal point is accepted in locales that don't group with it.

The Up and Down arrow keys always nudge the value by the nudge amount, whether or not nudge controls are shown; Page Up and Page Down nudge by ten times that, and Home and End jump to the minimum and maximum. Nudging an empty field starts from 0 (or the nearest limit). A nudge always moves the value: when the nudge amount is finer than the allowed precision, the value moves to the next allowed value in that direction instead of rounding back to where it was.

**Nudge controls** sit on the right of the field: a − and a + small subtle icon button (see _Buttons.md_) either side of a short divider, laid out as in _Inputs-Number Input.sketchframe_. They take no keyboard focus, as the arrow keys do the same job, and clicking them leaves focus where it was. Each control is disabled once the value reaches the limit it moves towards.

### Select Inputs

_See also: Inputs-Select Input.sketchframe_

Select inputs are used to select a value from a fixed list of options. Select inputs follow many of the same rules as text inputs in regards to styling, the left icon and the placeholder.

Developers may choose if a select input has typeahead capability, thus allowing users to filter options based on their query. If typeahead functionality is enabled, users should be able to type their query into the primary input box.

Where too many items are present in a select input's menu, the dropdown menu should scroll. By default the menu shows up to **five** options and scrolls beyond that; developers can choose a different maximum number of items, or a maximum pixel height instead. Either way, the menu never extends past the top or bottom of the page, and scrolls once it reaches it.

_See also: Select Input with Menu.sketchframe_

The default position of the dropdown menu should be selectable by the developer, or beneath the input by default. Where the system does not have sufficient height to display items in the dropdown, it should automatically flip orientation. The minimum height of the dropdown should be configurable by the developer as well, or default to 140px if unset: the menu shrinks to fit the space on its side down to this height, and flips to the other side when even that doesn't fit.

#### Select Field

On the right of the field is an up-and-down chevron in Dark Secondary, which is a system icon (see _Icons.md_), placed as in _Inputs-Select Input.sketchframe_. The placeholder and resting icon use Dark Secondary; the selected option's label uses Dark. The icon turns Dark while the menu is open or the field has keyboard focus.

1. **Without typeahead**, the field is a button. Hover adds a thin glass layer and press a thick glass layer, as on a subtle button, and it shows the focus indicator for keyboard focus only (see _Focus & State.md_). Clicking it, or pressing Enter, Space or the arrow keys, opens the menu.
2. **With typeahead**, the field is a text field and follows the text input's states: no press effect, a text cursor, and the focus indicator whenever it's focused. Clicking anywhere in it focuses it and opens the menu. Typing filters the options to those whose label contains the text, ignoring case. When nothing matches, the menu says so in a single Dark Secondary row ("No results" by default). Closing the menu without choosing puts the selected option's label back in the field.
3. **Disabled** select inputs draw their text and icons in the secondary color and don't open.

#### Select Menu

The menu uses the system's elevated Acrylic style (see _Menus.md_), with its shape, padding and items as in _Select Input with Menu.sketchframe_. It's at least as wide as the field, and grows to fit options with longer labels.

Each item has a check slot on the left (the icon slot in the Sketchframe), so labels line up whether or not their option is selected. The selected option shows a check there. Items subscribe to the interaction animations: the item under the pointer, or the one reached with the arrow keys, gains a thin glass layer, and pressing an item a thick glass one. When the menu opens, the selected option (or the first, if there's none) is highlighted, so the arrow keys continue from there. Disabled items are drawn in the secondary color and can't be chosen.

**Empty option:** developers can let users clear a select input. The menu then starts with an empty option, labelled "None" by default, whose label is drawn in Dark Secondary like the placeholder it brings back. Choosing it empties the field, and it holds the check while nothing is selected. With typeahead, it's hidden while the user is filtering.

**Scrolling:** a scrolling menu draws its own slim scrollbar on the right, and the menu's right padding widens to make room for it. Whenever there are options hidden above or below, an overflow indicator fades the menu towards its background (white in light mode) at that edge to encourage scrolling. _Select Input with Menu.sketchframe_ shows both, with the menu scrolled to the top and more options below.

**Motion:** the menu grows from 95% scale and sharpens from a 4px blur while fading in when it opens, and shrinks back to 95% and blurs while fading out when it closes, scaling from the middle of the edge facing the field: its top edge when it's below the field, its bottom edge when it's above. The entrance takes 200ms (a cubic ease-out) and the exit 150ms (a cubic ease-in-out); see _Animations.md — Menu Motion_.

---

## Other Inputs

"Other" inputs describe miscellaneous extra fields of different shapes and specifications that don't fit within the "standard" mould.

### Switches

_See also: Inputs-Switch.sketchframe_

Switches are boolean inputs generally used to control whether a feature is "on" or "off". Switches should generally be accompanied by a visible label to the left.

Switches should not be used to toggle several items in a list, and should not be used where state may be indeterminate. In these cases, a checkbox field is more versatile and should be used instead.

#### Switch States

1. **Off:** the thumb on the left, as in _Inputs-Switch.sketchframe_.
2. **On:** the thumb on the right, with a dark track, as in the Sketchframe.
3. **Toggling:** the thumb slides across, and the track and thumb colors change, using movement timing (150ms ease-out, the same in both directions; see _Buttons.md — Prominent Style_).
4. **Hover:** switches subscribe to the hover interaction animation. When off, hover adds a Dark Thin Glass layer; when on, the track is dark, so a White Thin Glass layer is used instead.
5. **Press:** switches don't show the press layer. Instead, while the pointer is held down the thumb stretches 4px wider towards the side it will travel to, keeping its other edge in place: an off thumb grows to the right, an on thumb grows to the left. The switch only toggles once the pointer is released, at which point the thumb slides across and shrinks back to its resting width in one movement. If the pointer is released away from the switch, the thumb shrinks back where it is and the switch doesn't toggle. Stretching and shrinking use movement timing. The keyboard (Space or Enter) toggles straight away without stretching.
6. **Focus:** keyboard focus shows the focus indicator (see _Focus & State.md_).
7. **Disabled:** the whole switch is shown at 50% opacity and doesn't respond.

**Dark mode:** _Inputs-Switch.sketchframe_ shows both modes side by side. The switch follows the foreground swap (see _Colors.md — Dark Mode_): off, the track is White Thin Glass with a White thumb; on, the track is White with a Dark thumb. Hover follows the same swap, so an off switch takes a White Thin Glass layer and an on switch a Dark Thin Glass one.

### Segmented Controls

_See also: Inputs-Segmented Control.sketchframe and Inputs-Segmented Control Option.sketchframe_

A segmented control is a group of two or more "segment" buttons, typically used to select exactly one choice from a set of options.

Each option in a segmented control may have a label composed of 1-2 words, typically <20 characters. They should contain no more than 5 options and should comfortably fit their container without option labels wrapping.

#### Segmented Control States

The control and its segments are drawn as in _Inputs-Segmented Control.sketchframe_ and _Inputs-Segmented Control Option.sketchframe_. Segments are of equal width, sized to the longest label.

1. **Selected:** the segment sits on a Dark pill and its label turns White. When the selection changes, the pill slides to the new segment over the movement duration (150ms; see _Buttons.md — Prominent Style_) with the curve `cubic-bezier(0.215, 0.61, 0.355, 1)`. Labels change color by masking rather than by fading: wherever the pill covers a label, part-way through the slide included, that part of the label is White.
2. **Hover:** unselected segments subscribe to the hover interaction animation, adding a Dark Thin Glass layer.
3. **Press:** segments show no press layer; the sliding pill is the feedback. The selected segment has no hover layer either, since choosing it again does nothing.
4. **Focus:** the control behaves as a radio group, with a single tab stop on the selected segment; the arrow keys move between segments and select them. Keyboard focus shows the focus indicator around the whole control (see _Focus & State.md_).
5. **Disabled:** a disabled control is shown at 50% opacity and doesn't respond. A single disabled segment draws its label in Dark Secondary and can't be selected.

**Dark mode:** _Inputs-Segmented Control.sketchframe_ and _Inputs-Segmented Control Option.sketchframe_ show both modes. The control follows the foreground swap (see _Colors.md — Dark Mode_): its background is White Thin Glass, labels are White, the selected segment sits on a White pill with a Dark label, and hover adds a White Thin Glass layer. The pill's masking works the same way, with the colors swapped.
