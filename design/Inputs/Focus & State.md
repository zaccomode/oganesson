# Focus & State

Every interactive element must show where focus is.

_See also: Focus & State Explorations.sketchframe_

## Focus Indicator

A focused control shows a **thin Secondary line just inside its edge** following the control's shape, as on the active text input in _Focus & State Explorations.sketchframe_. A control with smooth corners gets an indicator with matching smooth corners (see _Shapes.md_).

1. **Buttons, switches, segmented controls and select inputs** (without typeahead) show it for keyboard (and other non-pointer) focus only, not when focused by clicking or tapping. A segmented control draws it around the whole control.
2. **Text inputs, textareas, number inputs**, and select inputs with typeahead, show it whenever they're focused, however focus arrived, because it is their active state. Subtle inputs also take the thin glass background while focused (see _Inputs.md — Standard Input States_).

### Color

The indicator is drawn in the control's color: subtle Primary buttons use Primary Secondary, and subtle Danger buttons use Danger Secondary. Everything else, including dark subtle buttons, prominent buttons, switches and text inputs, uses Dark Secondary. In dark mode that's White Secondary, the foreground's secondary step, including on prominent buttons (see _Colors.md — Dark Mode_).

### Animation

The indicator follows the interaction animations (see _Animations.md_): it **appears instantly** and **fades out over 500ms** with the curve `cubic-bezier(0.16, 1, 0.3, 1)`. The instant appearance keeps focus feeling immediate. The slow fade-out shows where focus has just left, the same way hover and press fades show where the pointer has just been. With reduced motion, the indicator appears and disappears instantly.

Because Web squircles clip anything drawn outside them, the indicator is drawn as a separate shape over the control rather than as a border or outline of the control itself.
