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

Text that changes while it's on screen, such as a status label, a button's label or a counter, animates from its old version to its new one instead of swapping instantly. The old text leaves while the new text arrives in the same place, one word or one character at a time, so the eye follows the change instead of catching a flicker.

### Motion

Each word or character uses the same blur and fade as menus, travelling vertically:

- **Leaving:** the old text fades out, blurs to 4px and moves 0.3em up.
- **Arriving:** the new text fades in, sharpens from a 4px blur and rises 0.3em into place from below.

Both happen at once, so the old text appears to lift away as the new text rises up behind it. The distance is in ems, so it scales with the text's size.

| Phase          | Duration | Curve                                                   |
| -------------- | -------- | ------------------------------------------------------- |
| New text (in)  | 300ms    | `cubic-bezier(0.215, 0.61, 0.355, 1)`, a cubic ease-out |
| Old text (out) | 300ms    | `cubic-bezier(0.215, 0.61, 0.355, 1)`, a cubic ease-out |

The opacity, blur and movement share the same timing, so they move together.

### Words and Characters

Text animates word by word or character by character, and each word or character starts a little after the one before it, so the change ripples from start to end.

| Unit      | Stagger | Use for                                                              |
| --------- | ------- | -------------------------------------------------------------------- |
| Word      | 30ms    | Labels and sentences, such as _Saving…_ becoming _All changes saved_ |
| Character | 15ms    | Numbers, codes and single words, such as a counter or a timer        |

Word is the default. Spaces between words never animate. Characters are whole graphemes, so accented letters and emoji move as one.

The stagger counts from the first word or character that changes, so the ripple starts where the change does rather than waiting on text that stays put. In end-aligned text it runs the other way, from the last word or character that changes back towards the start (see Unchanged Text).

### Unchanged Text

Words or characters at the start of the text that are the same in both versions stay still and sharp, and only what comes after them animates. A counter going from 1,234 to 1,235 only animates the last digit, and _Saving changes_ becoming _Saving draft_ only animates _draft_. Matching only applies from the start: a word that appears in both versions but after the first difference still animates.

That only holds where the start of the text stays in place, which is when the text is start-aligned. In end-aligned text, such as a value right-aligned in a table or a summary row, the end stays in place instead, so the match runs from the end: words or characters at the end that are the same in both versions stay still, and only what comes before them animates. A weight going from _15.2 g_ to _155 g_ keeps _ g_ still and animates the number. The alignment is the text's own: end-aligned means aligned to the end of the line in the text's direction (right in left-to-right text). Centred and justified text match from the start, like start-aligned text.

### Width

The text's width changes smoothly from the old version's to the new one's, so whatever sits beside it, such as a unit after a value or the rest of a sentence, glides to its new place instead of jumping. The width follows the arriving text's timing (the _New text (in)_ duration and curve above) and starts as the change does. While the width changes, neither version reflows: each keeps its own line breaks and stays aligned to the edge that stays in place, so the narrower one is never squeezed and the wider one can briefly extend past the shrinking width as it leaves.

Text that animates in the first time it shows, or out when it's removed, takes its full width straight away; only a change from one version to another animates the width.

### Direction

Text rises up by default. It can drop down instead, with the old text leaving downwards and the new text arriving from above. Use down for a value that decreases or a sequence that moves backwards, such as a counter counting down, so the direction of the motion matches the direction of the change.

### Interruptions

If the text changes again before the last change has finished, the version that was arriving starts leaving straight away, and the newest version arrives as usual. (Currently a word that was only part-way in shows fully for a frame before it leaves; ideally it would leave from wherever it had got to.) Any number of old versions can be leaving at once; each is removed once it has faded out.

### Appearing and Disappearing

By default the text only animates when it changes: it appears instantly the first time it's shown, and disappears instantly when it's removed. Either can be turned on separately, in which case the text arrives or leaves with the same motion and stagger as a change, and on removal it stays in place until it has left.

### Size

The text takes up as much room as the widest version on screen. While an old version is leaving, the space can only grow, so nothing around it jumps mid-animation; once the old version has gone, the space snaps to fit the new text.

### Accessibility

Screen readers read the current text as a whole, never word by word or character by character, and never the leaving versions. Changes aren't announced by default; announce them with a live region where the change matters, such as a save status.

With reduced motion, the text changes instantly and there's no stagger.

### Implementation Notes

- Every version of the text sits in the same place, stacked, and each word or character is its own element so it can move and blur on its own.
- Once the new text has arrived, take its animations off entirely rather than holding the final frame. WebKit can keep drawing a finished filter, so text held at `blur(0px)` can stay blurred.
- Old versions are hidden from assistive tech and can't be selected or clicked while they leave.
