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
}

/** The locale's separators and digit grouping. */
function separators(locale?: string): Separators {
	const parts = new Intl.NumberFormat(locale, { useGrouping: true }).formatToParts(1234567890.1);
	const groups = parts.filter((p) => p.type === 'integer').map((p) => p.value.length);
	return {
		group: parts.find((p) => p.type === 'group')?.value ?? ',',
		decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.',
		primary: groups.length > 1 ? groups[groups.length - 1] : 3,
		secondary: groups.length > 2 ? groups[groups.length - 2] : 3
	};
}

/**
 * Reads what someone typed: `null` when it's empty, `NaN` when it isn't a
 * number. The locale's decimal separator marks the decimal point. Its grouping
 * separator (or a space) is accepted only where the locale puts one, so a
 * misplaced separator ("2,50" in en-US, "1.5" in de-DE) is rejected rather
 * than silently joining the digits either side of it.
 */
export function parseNumber(text: string, locale?: string): number | null {
	const { group, decimal, primary, secondary } = separators(locale);
	let s = text.trim();
	if (s === '') return null;
	// Unicode minus and other dashes people paste, and any space after the sign.
	s = s.replace(/^[\u2212\u2012\u2013]/, '-').replace(/^-\s+/, '-');
	// Spaces count as grouping in every locale; "G" marks a grouping separator.
	s = s.replace(/[\s\u00a0\u202f]/g, 'G');
	if (group.trim() !== '') s = s.split(group).join('G');
	const point = s.indexOf(decimal);
	const whole = point === -1 ? s : s.slice(0, point);
	const fraction = point === -1 ? '' : s.slice(point + decimal.length);
	const grouped = new RegExp(`^-?\\d{1,${secondary}}(G\\d{${secondary}})*G\\d{${primary}}$`);
	const wholeOk = /^-?\d*$/.test(whole) || grouped.test(whole);
	if (!wholeOk || !/^\d*$/.test(fraction)) return NaN;
	const plain = whole.replace(/G/g, '') + (point === -1 ? '' : '.' + fraction);
	if (!/^-?(\d+\.?\d*|\.\d+)$/.test(plain)) return NaN;
	return Number(plain);
}
