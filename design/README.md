# Design

The design system's source of truth is the Sketchframes (`.sketchframe` files) in these folders: exports of the Sketch designs, holding every layer's size, spacing, corners, colors, type styles, shadows and blurs. Read them with the Sketchframe tools (outline, node, tokens and annotations).

The Markdown files patch the Sketchframes together. They say what each Sketchframe shows, how components behave and when to use them, and give what a static design can't: motion and timing, keyboard and focus behaviour, responsive rules, accessibility and implementation notes. They avoid repeating measurements that are in a Sketchframe. Where a document does give a measurement, it's one the Sketchframes don't show, or one where the document deliberately differs from the Sketchframe (and says so).

Start with _Core_ for colors, type, shapes, icons and animation, then the folder or file for each component.
