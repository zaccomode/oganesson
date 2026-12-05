/**
 * Formatting, parsing and limiting for `<NumberInput>` (design/Inputs/Inputs.md:
 * Number Inputs). Values show with the locale's digit grouping ("1,234.5") and
 * are read back in the same locale, so grouping typed by people is accepted.
 */

export interface NumberRules {
	min: number;
	max: number;
	/** The most decimal places allowed; 0 allows whole numbers only. */
	decimals: number;
}

/** Rounds to `decimals` places, then keeps the result within `min` and `max`. */
export function limit(n: number, { min, max, decimals }: NumberRules): number {
	const factor = 10 ** decimals;
	const rounded = Math.round(n * factor) / factor;
	// Rounding can step past a limit that isn't itself on the precision grid.
	return Math.min(Math.max(rounded, min), max);
}

export function formatNumber(n: number, decimals: number, locale?: string): string {
	return new Intl.NumberFormat(locale, {
		maximumFractionDigits: decimals,
		useGrouping: true
	}).format(n);
}

/** The locale's grouping and decimal separators. */
function separators(locale?: string): { group: string; decimal: string } {
	const parts = new Intl.NumberFormat(locale, { useGrouping: true }).formatToParts(11111.1);
	return {
		group: parts.find((p) => p.type === 'group')?.value ?? ',',
		decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.'
	};
}

/**
 * Reads what someone typed: `null` when it's empty, `NaN` when it isn't a
 * number. The locale's grouping separators and spaces are ignored, and its
 * decimal separator marks the decimal point.
 */
export function parseNumber(text: string, locale?: string): number | null {
	const { group, decimal } = separators(locale);
	let s = text.replace(/[\s\u00a0\u202f]/g, '');
	if (s === '') return null;
	// Unicode minus and other dashes people paste.
	s = s.replace(/^[\u2212\u2012\u2013]/, '-');
	if (group.trim() !== '') s = s.split(group).join('');
	if (decimal !== '.') s = s.split(decimal).join('.');
	if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
	return Number(s);
}
