# Animations

Oganesson offers many unique animations that are used throughout the application to indicate interaction, movement, and position.

## Interaction Animations

Interaction animations give feedback when the user hovers over or presses an interactive surface, such as a button or input. They apply to an element's colours (its background and its foreground) and are deliberately asymmetrical: a colour change appears instantly when the interaction begins, then fades out slowly once it ends. The instant response makes the interface feel immediate, and the slow fade shows where the user has just been.

Movement, such as a prominent button rising on hover, is not an interaction animation and is not covered by these rules. Movement uses short, symmetrical timing instead (150ms ease-out both ways; see _Buttons.md — Prominent Style_).

### Timing

| Interaction | In      | Out    |
| ----------- | ------- | ------ |
| Hover       | Instant | 500ms  |
| Press       | Instant | 1000ms |
| Focus       | Instant | 500ms  |

All fade-outs use the easing curve `cubic-bezier(0.16, 1, 0.3, 1)`, a strong ease-out that moves most of the way quickly and then settles gently. Fade-ins are instant, so no easing applies to them.

The same timing applies to both background and foreground changes, so an element's colours always move together.

### Hover

When hovered, a subtle surface gains a thin glass layer on top of its current background, so hover stacks the same way press does (see _Buttons.md — Subtle Style_ and _Subtle Button State Exploration.sketchframe_):

1. **Inactive surfaces** go from transparent to one layer of thin glass.
2. **Active surfaces**, whose background is already thin glass, gain a second thin glass layer on top.

When hover ends, the layer fades out over 500ms. Disabled surfaces don't respond to hover.

Hover effects only apply on devices with a pointer that can hover. On touch screens, a tap shows the press effect alone, so no hover state is left behind after the finger lifts.

### Press

The press effect is drawn as a separate layer on top of the element's current background, so it stacks on the hover effect instead of replacing it, as described in _Buttons.md — Subtle Style_. The layer appears instantly when pressed, fades out over 1000ms on release, follows the element's corner radius, and doesn't capture pointer events.

1. **Subtle surfaces** use a thick glass layer, darkening the surface.
2. **Prominent buttons** use a lightening layer over their gradient.

Disabled surfaces don't show the press effect. Neither do text inputs: pressing one focuses it, and its active state shows that instead (see _Inputs.md_). Nor do switches: pressing one stretches its thumb towards where it will travel, using movement timing (see _Inputs.md — Switch States_).

### Focus

The focus indicator follows the same pattern: it appears instantly when a control gains focus and fades out over 500ms when focus leaves (see _Focus & State.md_).

### Reduced Motion

When the user has requested reduced motion, every duration is zero: colours change instantly in both directions. The visual states themselves are unchanged.

### Applies To

1. **Subtle buttons**, in all variants (default, icon, row).
2. **Prominent buttons**, for their background only. Their raise and push-down movement is specified separately.
3. **Inputs**, such as the text input, the select input and the switch (hover only; its thumb slide and press stretch use movement timing).
4. **Menu items**, such as a menu's row buttons and a select input's options. The highlighted item, whether under the pointer or reached with the arrow keys, takes the hover layer.

## Menu Motion

Menus, select input menus and modals grow from 95% scale and sharpen from a 4px blur while fading in when they open, and shrink back to 95% and blur back to 4px while fading out when they close. The drop shadow grows in with them. Menus scale from the middle of the edge facing the control: the top edge when the menu is below it, the bottom edge when it's above. Menus aligned to one end of their control scale from the corner on that end instead (see _Menus.md — Motion_), and modals scale from their centre (see _Modals.md — Motion_). Tooltips use the same motion, and also start 4px nearer their trigger, so they rise up out of it or drop down from it (see _Buttons.md — Tooltips_).

| Phase    | Duration | Curve                                                       |
| -------- | -------- | ----------------------------------------------------------- |
| Entrance | 200ms    | `cubic-bezier(0.215, 0.61, 0.355, 1)`, a cubic ease-out     |
| Exit     | 150ms    | `cubic-bezier(0.645, 0.045, 0.355, 1)`, a cubic ease-in-out |

The scale, shadow, fade and blur all use the same timing, so they move together. The entrance starts fast and settles gently into place. The exit is quicker and accelerates smoothly away, so a closing menu gets out of the way without snapping (see _Inputs.md — Select Menu_). With reduced motion, menus, tooltips and modals appear and disappear instantly.

Implementation note: apply the fade and blur to the element that carries the acrylic backdrop blur (and to anything drawn beside it, such as the inner-shadow overlay), never to an ancestor of it. Any filter on an ancestor, even `blur(0px)` at rest, or opacity below 1, isolates a descendant's backdrop blur, so the acrylic stops blurring the page behind it. The scale and drop shadow can sit on an outer element, since transforms don't isolate backdrops.

## Reveal Motion

Content that appears or disappears within its parent, such as a form field that only applies while a switch is on, reveals itself rather than snapping in or out. It fades in, sharpens from a 4px blur and grows from 95% scale (from its top edge) as it appears, and fades, blurs and shrinks back as it disappears. Its height opens up and closes with it, along with its padding, borders and the gap before it, so the content after it slides into place instead of jumping.

| Phase    | Duration | Curve                                                       |
| -------- | -------- | ----------------------------------------------------------- |
| Entrance | 200ms    | `cubic-bezier(0.215, 0.61, 0.355, 1)`, a cubic ease-out     |
| Exit     | 150ms    | `cubic-bezier(0.645, 0.045, 0.355, 1)`, a cubic ease-in-out |

With reduced motion, the content appears and disappears instantly. If the content is reversed partway through (the switch flipped back), it starts the other direction from where it is.

## Text Motion

_Draft: the details are still being explored before a final spec._

Text that changes during its lifetime, such as a status label or a counter, animates between its old and new versions instead of swapping instantly. It uses the menu motion's blur and fade, travelling vertically: the old text fades out, blurs to 4px and moves 0.3em up, while the new text fades in, sharpens from a 4px blur and rises 0.3em into place. Text can travel the other way, dropping down instead, which suits a value that counts down or a list that moves backwards.

The text animates word by word or character by character, each word or character starting a little after the one before it (30ms between words, 15ms between characters). Words or characters at the start that haven't changed stay still, so a counter going from 1,234 to 1,235 only animates the last digit.

| Phase          | Duration | Curve                                                       |
| -------------- | -------- | ----------------------------------------------------------- |
| New text (in)  | 200ms    | `cubic-bezier(0.215, 0.61, 0.355, 1)`, a cubic ease-out     |
| Old text (out) | 150ms    | `cubic-bezier(0.645, 0.045, 0.355, 1)`, a cubic ease-in-out |

By default text only animates when it changes, not when it first appears or when it's removed; either can be turned on. With reduced motion, the text changes instantly. Screen readers read the current text as a whole, never word by word.
