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
	// `|| 0` turns -0 into 0, so the field never shows "-0".
	return Math.min(Math.max(rounded, min), max) || 0;
}

export function formatNumber(n: number, decimals: number, locale?: string): string {
	return new Intl.NumberFormat(locale, {
		maximumFractionDigits: decimals,
		useGrouping: true
	}).format(n);
}

/**
 * Moves `value` by `steps` steps of `step`, then limits it like `limit`. When
 * `step` is finer than `decimals` allows, rounding could take the value back
 * where it started, so a nudge that would stay put moves one unit of precision
 * in its direction instead (Inputs.md: Number Inputs).
 */
export function nudgeValue(value: number, steps: number, step: number, rules: NumberRules): number {
	const next = value + steps * step;
	const factor = 10 ** rules.decimals;
	let rounded = Math.round(next * factor) / factor;
	if (steps < 0 && rounded >= value) rounded = Math.floor(next * factor) / factor;
	else if (steps > 0 && rounded <= value) rounded = Math.ceil(next * factor) / factor;
	return limit(rounded, rules);
}

interface Separators {
	group: string;
	decimal: string;
	/** Digits in the last group before the decimal point (3 in "1,234,567"). */
	primary: number;
	/** Digits in each group before that (2 in en-IN's "12,34,567"). */
	secondary: number;
	/** The locale's digits 0–9, which may not be ASCII (e.g. ar-EG). */
	digits: string[];
}

/** The locale's separators, digit grouping and digits. */
function separators(locale?: string): Separators {
	const parts = new Intl.NumberFormat(locale, { useGrouping: true }).formatToParts(1234567890.1);
	const groups = parts.filter((p) => p.type === 'integer').map((p) => p.value.length);
	const plain = new Intl.NumberFormat(locale, { useGrouping: false });
	return {
		group: parts.find((p) => p.type === 'group')?.value ?? ',',
		decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.',
		primary: groups.length > 1 ? groups[groups.length - 1] : 3,
		secondary: groups.length > 2 ? groups[groups.length - 2] : 3,
		digits: Array.from({ length: 10 }, (_, d) => plain.format(d))
	};
}

/** Marks a grouping separator while parsing; people can't type it. */
const G = '\u0000';

/**
 * Reads what someone typed: `null` when it's empty, `NaN` when it isn't a
 * number. The locale's decimal separator marks the decimal point, as does "."
 * where the locale doesn't group with it. Its grouping separator (or a space)
 * is accepted only where the locale puts one, or every three digits, so a
 * misplaced separator ("2,50" in en-US, "1.5" in de-DE) is rejected rather
 * than silently joining the digits either side of it. The locale's own digits
 * are read as well as ASCII ones.
 */
export function parseNumber(text: string, locale?: string): number | null {
	const { group, decimal, primary, secondary, digits } = separators(locale);
	let s = text.trim();
	if (s === '') return null;
	if (s.includes(G)) return NaN;
	digits.forEach((d, i) => {
		if (d !== String(i)) s = s.split(d).join(String(i));
	});
	// Unicode minus and other dashes people paste, and any space after the sign.
	s = s.replace(/^[\u2212\u2012\u2013]/, '-').replace(/^-\s+/, '-');
	// Spaces count as grouping in every locale.
	s = s.replace(/[\s\u00a0\u202f]/g, G);
	if (group.trim() !== '') s = s.split(group).join(G);
	// A "." typed as the decimal point, as on a numeric keypad, where "." isn't grouping.
	if (decimal !== '.' && group !== '.') s = s.split('.').join(decimal);
	const point = s.indexOf(decimal);
	const whole = point === -1 ? s : s.slice(0, point);
	const fraction = point === -1 ? '' : s.slice(point + decimal.length);
	const pattern = (first: number, rest: number) =>
		new RegExp(`^-?\\d{1,${rest}}(${G}\\d{${rest}})*${G}\\d{${first}}$`);
	const wholeOk =
		/^-?\d*$/.test(whole) ||
		pattern(primary, secondary).test(whole) ||
		// Thousands grouping is accepted everywhere, e.g. pasted into an en-IN field.
		pattern(3, 3).test(whole);
	if (!wholeOk || !/^\d*$/.test(fraction)) return NaN;
	const plainText = whole.split(G).join('') + (point === -1 ? '' : '.' + fraction);
	if (!/^-?(\d+\.?\d*|\.\d+)$/.test(plainText)) return NaN;
	return Number(plainText);
}
