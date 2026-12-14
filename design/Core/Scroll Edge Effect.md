# Scroll Edge Effect

_See also: Scroll Edge Effect.sketchframe and Scroll Edge Effect (Dark).sketchframe_

Oganesson's _scroll edge effect_ is used to elevate toolbars and action bars on scrollable content. It uses a progressive blur and gradient background to provide a smooth elevation from the content behind it.

The scroll edge effect should only be used where there is content on top of it; most regular scroll overflow without a toolbar should cleanly overflow.

## Layout

The effect is a bar across the full width of the top or bottom edge of the scrolling area, pinned there while the content scrolls underneath. Its contents (toolbars, and optionally a title that fills the space between them) sit in a row, centred vertically, and centred horizontally when nothing fills the row. The spacing and padding are in _Scroll Edge Effect.sketchframe_, which shows a top bar with a title and a bottom bar with a centred toolbar.

## Appearance

1. **Gradient:** a translucent Background 1 at the edge fading to transparent at the content side. The stops are one-off values, set on the _Light/Smooth Edge Effect (Top)_ and _(Bottom)_ styles in _Scroll Edge Effect.sketchframe_, and the _Dark/Smooth Edge Effect_ styles in _Scroll Edge Effect (Dark).sketchframe_. In dark mode the gradient is built from the dark Background 1, so it darkens the content towards the edge rather than lightening it.
2. **Progressive blur:** a background blur that's strongest at the edge and eases to none at the content side, drawn under the gradient. Its radius is on the same styles, and is the same in both modes.

On the Web, where a blur's radius can't vary across an element, the progressive blur is made of four stacked background-blur bands, doubling in radius from the content side up to the full radius at the edge (for a 4px blur: 0.5px, 1px, 2px and 4px), each faded in and out with a mask so neighbouring bands blend. Because a mask, filter, opacity below 1 or background blur on an element stops its descendants' background blurs from seeing what's behind it, the bands sit beside the toolbars, never around them.

## Interaction

The effect doesn't take pointer input: clicks and scrolling on the faded areas around the toolbars reach the content underneath.
