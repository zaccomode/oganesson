# Colors

_See also: Colors.sketchframe_

Oganesson uses a unique opacity-based color palette system to allow dynamic layering of styles.

## Palette

There are four colors (Dark, White, Primary and Danger), and each comes in four steps: Solid, Secondary, Thick Glass and Thin Glass. The solid step is the color itself; the others are the same color at a lower opacity, so they tint whatever sits behind them and can be stacked. The values are the color variables in _Colors.sketchframe_, named `<Color>/<Color> (<Step>)`; take them from there.

1. **Solid** is used for primary foreground content such as text and icons.
2. **Secondary** is used for secondary text, such as small labels, subtitles and captions.
3. **Thick Glass** and **Thin Glass** are used for surface backgrounds and the hover and press layers described in _Animations.md_.

These are the only paletted colors. A few components use one-off values specific to them (for example, the prominent button's black-gray gradient); those are documented with the component, not here.

## Backgrounds

There are two backgrounds, also color variables in _Colors.sketchframe_:

1. **Background 1** is the page background.
2. **Background 2 (Acrylic)** is a translucent white for elevated surfaces. It's always combined with a background blur, as set on the _Acrylic (Elevated)_ style in each component's Sketchframe (menus, toolbar groups, dialog modals and tooltips).

## Dark Mode

Oganesson is light-only for now; a dark palette is being designed.
