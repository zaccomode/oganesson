import { describe, expect, it } from 'vitest';
import { isSpace, sharedPrefix, splitText } from './text-transition';

describe('splitText', () => {
	it('splits words, keeping the whitespace between them', () => {
		expect(splitText('Saved  just now', 'word')).toEqual(['Saved', '  ', 'just', ' ', 'now']);
		expect(splitText(' lead', 'word')).toEqual([' ', 'lead']);
		expect(splitText('', 'word')).toEqual([]);
	});

	it('splits characters by grapheme', () => {
		expect(splitText('12 a', 'character')).toEqual(['1', '2', ' ', 'a']);
		expect(splitText('é👍🏽', 'character')).toEqual(['é', '👍🏽']);
	});
});

describe('sharedPrefix', () => {
	it('counts the leading segments that match', () => {
		expect(sharedPrefix(['1', ',', '2', '3', '4'], ['1', ',', '2', '3', '5'])).toBe(4);
		expect(sharedPrefix(['a'], ['b'])).toBe(0);
		expect(sharedPrefix(['a', 'b'], ['a'])).toBe(1);
	});
});

describe('isSpace', () => {
	it('matches whitespace only', () => {
		expect(isSpace('  ')).toBe(true);
		expect(isSpace(' a')).toBe(false);
	});
});
