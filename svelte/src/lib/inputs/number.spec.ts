import { describe, expect, it } from 'vitest';
import { formatNumber, limit, nudgeValue, parseNumber } from './number';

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

	it('accepts other grouping patterns and typed spaces', () => {
		expect(parseNumber('12,34,567', 'en-IN')).toBe(1234567);
		expect(parseNumber('1,234,567.25', 'en-US')).toBe(1234567.25);
		expect(parseNumber('1234', 'en-US')).toBe(1234);
		expect(parseNumber('- 5', 'en-US')).toBe(-5);
		expect(parseNumber('.5', 'en-US')).toBe(0.5);
		expect(parseNumber('1,234,567', 'en-IN')).toBe(1234567);
	});

	it('reads a typed "." as the decimal point where it is not grouping', () => {
		expect(parseNumber('1.5', 'fr-FR')).toBe(1.5);
		expect(parseNumber('1 234.5', 'fr-FR')).toBe(1234.5);
		expect(parseNumber('1,5.2', 'fr-FR')).toBeNaN();
	});

	it("reads the locale's own digits", () => {
		const n = formatNumber(1234.5, 1, 'ar-EG');
		expect(parseNumber(n, 'ar-EG')).toBe(1234.5);
	});

	it('rejects misplaced grouping separators instead of joining the digits', () => {
		expect(parseNumber('2,50', 'en-US')).toBeNaN();
		expect(parseNumber('1,5', 'en-US')).toBeNaN();
		expect(parseNumber('12,34,5', 'en-US')).toBeNaN();
		expect(parseNumber('1.5', 'de-DE')).toBeNaN();
		expect(parseNumber('1 5', 'en-US')).toBeNaN();
		expect(parseNumber('1,234.5,6', 'en-US')).toBeNaN();
		expect(parseNumber('1,2345', 'en-US')).toBeNaN();
		expect(parseNumber('1G234', 'en-US')).toBeNaN();
		expect(parseNumber('1\u0000234', 'en-US')).toBeNaN();
	});

	it('returns NaN for anything else', () => {
		expect(parseNumber('abc', 'en-US')).toBeNaN();
		expect(parseNumber('1.2.3', 'en-US')).toBeNaN();
		expect(parseNumber('12-', 'en-US')).toBeNaN();
	});
});

describe('nudgeValue', () => {
	const rules = { min: 0, max: 10, decimals: 0 };

	it('moves by the step', () => {
		expect(nudgeValue(4, 1, 1, rules)).toBe(5);
		expect(nudgeValue(4, -10, 1, rules)).toBe(0);
		expect(nudgeValue(0.1, 2, 0.1, { ...rules, decimals: 1 })).toBe(0.3);
	});

	it('always moves when the step is finer than the precision', () => {
		expect(nudgeValue(1, -1, 0.5, rules)).toBe(0);
		expect(nudgeValue(1, 1, 0.5, rules)).toBe(2);
		expect(nudgeValue(2, -1, 0.25, rules)).toBe(1);
		expect(nudgeValue(2, 1, 0.25, rules)).toBe(3);
	});

	it('never gives negative zero', () => {
		expect(Object.is(nudgeValue(-1, 1, 0.5, { min: -10, max: 10, decimals: 0 }), 0)).toBe(true);
		expect(Object.is(limit(-0.4, { min: -10, max: 10, decimals: 0 }), 0)).toBe(true);
	});

	it('stays within the limits', () => {
		expect(nudgeValue(0, -1, 0.5, rules)).toBe(0);
		expect(nudgeValue(10, 1, 0.5, rules)).toBe(10);
	});
});
