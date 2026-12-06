import { describe, expect, it } from 'vitest';
import { dropIndex, moveItem } from './sortable';

describe('moveItem', () => {
	it('moves an item down and up', () => {
		expect(moveItem(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
		expect(moveItem(['a', 'b', 'c', 'd'], 3, 1)).toEqual(['a', 'd', 'b', 'c']);
	});

	it('returns null when nothing moves', () => {
		expect(moveItem(['a', 'b'], 1, 1)).toBeNull();
		expect(moveItem(['a', 'b'], 0, -1)).toBeNull();
		expect(moveItem(['a', 'b'], 1, 2)).toBeNull();
		expect(moveItem(['a', 'b'], -1, 0)).toBeNull();
	});

	it("doesn't change the original", () => {
		const items = ['a', 'b'];
		moveItem(items, 0, 1);
		expect(items).toEqual(['a', 'b']);
	});
});

describe('dropIndex', () => {
	// Rows 40px tall with 8px gaps, and one taller row: 0–40, 48–88, 96–196, 204–244.
	const rows = [
		{ top: 0, height: 40 },
		{ top: 48, height: 40 },
		{ top: 96, height: 100 },
		{ top: 204, height: 40 }
	];

	it('stays put over its own slot', () => {
		expect(dropIndex(rows, 1, 60)).toBe(1);
	});

	it('only passes a row once the pointer crosses its middle', () => {
		expect(dropIndex(rows, 0, 60)).toBe(0);
		expect(dropIndex(rows, 0, 70)).toBe(1);
		expect(dropIndex(rows, 1, 140)).toBe(1);
		expect(dropIndex(rows, 1, 150)).toBe(2);
		expect(dropIndex(rows, 3, 150)).toBe(3);
		expect(dropIndex(rows, 3, 140)).toBe(2);
	});

	it('counts every row passed in one move', () => {
		expect(dropIndex(rows, 0, 210)).toBe(2);
		expect(dropIndex(rows, 0, 230)).toBe(3);
		expect(dropIndex(rows, 3, 10)).toBe(0);
		expect(dropIndex(rows, 3, 30)).toBe(1);
	});

	it('treats the gap between rows as past the row before it', () => {
		expect(dropIndex(rows, 0, 92)).toBe(1);
		expect(dropIndex(rows, 3, 92)).toBe(2);
		expect(dropIndex(rows, 1, 92)).toBe(1);
		expect(dropIndex(rows, 2, 92)).toBe(2);
	});

	it('goes to the nearest end past the list', () => {
		expect(dropIndex(rows, 2, -500)).toBe(0);
		expect(dropIndex(rows, 0, 900)).toBe(3);
	});

	it('handles an empty list', () => {
		expect(dropIndex([], 0, 10)).toBe(0);
	});
});
