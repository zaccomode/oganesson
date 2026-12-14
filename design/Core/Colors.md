# Colors

_See also: Color Palette (Light).sketchframe and Color Palette (Dark).sketchframe_

Oganesson uses a unique opacity-based color palette system to allow dynamic layering of styles.

The palette comes in two modes, light and dark. Each mode has its own copy of every color variable, so the values are in two Sketchframes: _Color Palette (Light).sketchframe_ and _Color Palette (Dark).sketchframe_. Variables are named `<Color>/<Mode>/<Color> (<Step>)`, such as `Primary/Dark/Primary (Thin Glass)`, and backgrounds `Backgrounds/<Mode>/<Background>`. Take the values from there.

## Palette

Every color comes in four steps: Solid, Secondary, Thick Glass and Thin Glass. The solid step is the color itself; the others are the same color at a lower opacity, so they tint whatever sits behind them and can be stacked. The opacity of each step isn't the same for every color, or in both modes, so take every step from the Sketchframes rather than deriving it from the solid color.

1. **Solid** is used for primary foreground content such as text and icons.
2. **Secondary** is used for secondary text, such as small labels, subtitles and captions.
3. **Thick Glass** and **Thin Glass** are used for surface backgrounds and the hover and press layers described in _Animations.md_.

### Neutrals and Colorways

There are four core colors, used throughout the components:

1. **Dark** and **White**, the two neutrals. One of them is the foreground and the other the inverse, depending on the mode (see Dark Mode below).
2. **Primary**, for emphasis, such as a selected navigation button or a recommended action.
3. **Danger**, for destructive or dangerous actions.

### Accent Colors

Seven accent colors complete the palette: **Blood Orange**, **Tangerine**, **Corn**, **Sage**, **Cyan**, **Navy** and **Lavender**. They have the same four steps, in both modes. No component uses them yet; they're for content, such as tags, categories, avatars and charts. They aren't button colorways: subtle buttons stay Dark, Primary or Danger (see _Buttons.md_).

These are the only paletted colors. A few components use one-off values specific to them (for example, the prominent button's black-gray gradient); those are documented with the component, not here.

## Backgrounds

There are three backgrounds, also color variables in the palette Sketchframes:

1. **Background 1** is the page background, and the fill of sheet modals.
2. **Background 2 (Acrylic)** is a translucent surface for acrylic that sits on the page.
3. **Background 3 (Elevated Acrylic)** is a translucent surface for elevated acrylic: menus, select menus, toolbar groups, dialog modals and tooltips. It's always combined with a background blur, as set on the _Light/Acrylic (Elevated)_ and _Dark/Acrylic (Elevated)_ styles in each component's Sketchframes.

In light mode, Background 2 and Background 3 have the same value. In dark mode they differ: elevated acrylic is lighter than plain acrylic, because in the dark a surface shows its height by getting lighter rather than by casting a shadow. Components that are elevated must use Background 3, never Background 2, so they're right in both modes.

## Dark Mode

Dark mode has its own palette, and a few surfaces change their treatment as well as their colors. The components drawn in both modes are:

| Component                 | Light                                        | Dark                                   |
| ------------------------- | -------------------------------------------- | -------------------------------------- |
| Palette                   | _Color Palette (Light).sketchframe_          | _Color Palette (Dark).sketchframe_     |
| Scroll edge effect        | _Scroll Edge Effect.sketchframe_             | _Scroll Edge Effect (Dark).sketchframe_ |
| Toolbars                  | _Toolbars.sketchframe_                       | _Toolbars (Dark).sketchframe_          |
| Dialog modals             | _Dialog Modal.sketchframe_                   | _Dialog Modal (Dark).sketchframe_      |
| Sheet modals              | _Sheet Modal.sketchframe_                    | _Sheet Modal (Dark).sketchframe_       |
| Switches                  | _Inputs-Switch.sketchframe_ (both modes)     | (same file)                            |
| Segmented controls        | _Inputs-Segmented Control.sketchframe_ and _Inputs-Segmented Control Option.sketchframe_ (both modes) | (same files) |

Every other component follows the rules below until it has a dark Sketchframe of its own.

### Foreground and Inverse

In light mode the foreground is **Dark** and the inverse is **White**. In dark mode they swap: the foreground is **White** and the inverse is **Dark**. Wherever a component document says Dark (text, icons, placeholders, hover and press layers, separators, the focus indicator), it means the foreground, and wherever it says White it means the inverse. Each takes the same step it names: "Dark Thin Glass" in light mode is White Thin Glass, from the dark palette, in dark mode.

So in dark mode, text and icons are White, secondary text is White Secondary, subtle buttons hover with White Thin Glass and press with White Thick Glass, and toolbar separators are White Thick Glass, as in _Toolbars (Dark).sketchframe_. Where light mode puts White on a Dark surface, dark mode puts Dark on a White one: an on switch has a White track and a Dark thumb, and a segmented control's selected pill is White with a Dark label.

Build the components against these roles, not against the literal colors, so one set of components draws both modes (see Implementation below).

The exceptions are:

1. **Prominent buttons** are the same in both modes: the same black-gray gradient, rim and highlight, a White foreground and a White Thick Glass press layer, all taken from the light palette. _Dialog Modal (Dark).sketchframe_ shows one on a dark dialog.
2. **Primary, Danger and the accent colors** don't swap. They have their own, brighter dark-mode values, which keep them readable on the dark backgrounds.

### Elevated Surfaces

Elevated acrylic (menus, select menus, toolbar groups, dialog modals and tooltips) changes its treatment in dark mode, as set on the _Dark/Acrylic (Elevated)_ and _Modals/Dark/Dialog Modal_ styles:

1. **Fill:** the dark Background 3, which is lighter and greyer than the page.
2. **Edge:** a White Thin Glass border, which separates the surface from a dark page where a shadow alone wouldn't show. Light mode has no border.
3. **Highlight:** no inner white highlight along the top. Light mode's highlight is a light-only effect.
4. **Shadow:** a stronger drop shadow, with more layers, so it still shows against the dark page.

Sheet modals, which aren't acrylic, also take the White Thin Glass border and the stronger shadow in dark mode, and lose the highlight (_Modals/Dark/Modal Sheet_ style). The scroll edge effect fades from the dark Background 1 (see _Scroll Edge Effect.md_).

### Choosing the Mode

By default, Oganesson follows the system's appearance setting, and switches live if the user changes it. An app can instead fix the mode, either for the whole app (for a user setting of Light, Dark or System) or for one part of the page, such as a dark preview inside a light page. A part of the page in a fixed mode, and everything inside it, draws in that mode, including menus, tooltips and modals opened from inside it.

The mode switches instantly, with no transition, so the page never shows a half-swapped mix of the two palettes.

### Implementation

On the web:

1. Expose the palette as one set of CSS custom properties per role (foreground, inverse, Primary, Danger, each accent, and the three backgrounds, each with its four steps), and give them light values by default and dark values under dark mode. Components only use the role properties, never a mode's values directly.
2. Follow the system with `prefers-color-scheme`, and let an attribute on any element fix the mode for that element and everything inside it (`data-og-theme="light"` or `"dark"`). The attribute beats the media query.
3. Set `color-scheme` to match the mode, so the browser draws its own parts (scrollbars, autofill, the text caret) to suit.
4. Menus, tooltips and modals are portalled out of the element that opened them, so they must carry that element's mode with them rather than picking up the page's.
5. Elevation differs by more than color (border, highlight and shadow), so give elevation its own properties per mode too, rather than deriving the dark style from the light one.
