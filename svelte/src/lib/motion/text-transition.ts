/**
 * Splitting text for `<TextTransition>`: into words (with the whitespace
 * between them as separate segments) or into characters (grapheme clusters, so
 * emoji and accented letters stay whole).
 */

export type TextTransitionUnit = 'word' | 'character';

export function splitText(text: string, by: TextTransitionUnit): string[] {
	if (text === '') return [];
	if (by === 'word') return text.split(/(\s+)/).filter((s) => s !== '');
	if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
		const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
		return [...segmenter.segment(text)].map((s) => s.segment);
	}
	return Array.from(text);
}

/** Whether a segment is only whitespace, which never animates. */
export const isSpace = (segment: string) => /^\s+$/.test(segment);

/** How many leading segments two splits share; these stay still on a change. */
export function sharedPrefix(a: readonly string[], b: readonly string[]): number {
	let i = 0;
	while (i < a.length && i < b.length && a[i] === b[i]) i++;
	return i;
}

/** How many trailing segments two splits share; in end-aligned text these stay still on a change. */
export function sharedSuffix(a: readonly string[], b: readonly string[]): number {
	let i = 0;
	while (i < a.length && i < b.length && a[a.length - 1 - i] === b[b.length - 1 - i]) i++;
	return i;
}
