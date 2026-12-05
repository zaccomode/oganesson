import { describe, expect, it } from 'vitest';
import { formatNumber, limit, parseNumber } from './number';

describe('limit', () => {
	const rules = { min: 0, max: 100, decimals: 0 };

	it('keeps values within min and max', () => {
		expect(limit(-5, rules)).toBe(0);
		expect(limit(250, rules)).toBe(100);
		expect(limit(42, rules)).toBe(42);
	});

	it('rounds to the allowed decimal places', () => {
		expect(limit(4.6, rules)).toBe(5);
		expect(limit(1.005 + 0.234, { ...rules, decimals: 2 })).toBe(1.24);
		expect(limit(0.1 + 0.2, { ...rules, decimals: 1 })).toBe(0.3);
	});

	it('clamps after rounding', () => {
		expect(limit(99.6, { min: 0, max: 99.5, decimals: 0 })).toBe(99.5);
	});
});

describe('formatNumber', () => {
	it('groups digits and limits decimals', () => {
		expect(formatNumber(1234567, 0, 'en-US')).toBe('1,234,567');
		expect(formatNumber(1234.567, 2, 'en-US')).toBe('1,234.57');
		expect(formatNumber(1234.5, 2, 'de-DE')).toBe('1.234,5');
	});
});

describe('parseNumber', () => {
	it('reads empty text as null', () => {
		expect(parseNumber('', 'en-US')).toBeNull();
		expect(parseNumber('   ', 'en-US')).toBeNull();
	});

	it('ignores grouping and spaces', () => {
		expect(parseNumber('1,234', 'en-US')).toBe(1234);
		expect(parseNumber(' 1 234.5 ', 'en-US')).toBe(1234.5);
		expect(parseNumber('1.234,5', 'de-DE')).toBe(1234.5);
		expect(parseNumber('1 234,5', 'fr-FR')).toBe(1234.5);
	});

	it('reads negatives, including a typographic minus', () => {
		expect(parseNumber('-12', 'en-US')).toBe(-12);
		expect(parseNumber('−12', 'en-US')).toBe(-12);
	});

	it('returns NaN for anything else', () => {
		expect(parseNumber('abc', 'en-US')).toBeNaN();
		expect(parseNumber('1.2.3', 'en-US')).toBeNaN();
		expect(parseNumber('12-', 'en-US')).toBeNaN();
	});
});
