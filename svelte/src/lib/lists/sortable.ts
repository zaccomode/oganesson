/** Props to spread on a sortable row's drag handle, such as a `<SortableHandle>`. */
// A type, not an interface, so it fits where button attributes are expected.
export type SortableHandleProps = {
	onpointerdown: (event: PointerEvent) => void;
	onkeydown: (event: KeyboardEvent) => void;
	'aria-label': string;
	'aria-keyshortcuts': string;
};

/** A copy of `items` with the item at `from` moved to `to`, or `null` if nothing moves. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] | null {
	if (from < 0 || from >= items.length || to < 0 || to >= items.length || from === to) {
		return null;
	}
	const next = [...items];
	const [item] = next.splice(from, 1);
	next.splice(to, 0, item);
	return next;
}

/** A row's layout position along the list, as `offsetTop` and `offsetHeight` give it. */
export interface RowSpan {
	top: number;
	height: number;
}

/**
 * Where the row at `from` belongs with the pointer at `y`, measured as the rows'
 * layout positions are. The row only moves once the pointer passes the middle
 * of the row it's passing, so rows of different heights don't swap back and
 * forth. Above the first row or below the last, it goes to that end.
 */
export function dropIndex(rows: readonly RowSpan[], from: number, y: number): number {
	if (rows.length === 0) return from;
	const last = rows.length - 1;
	const clamped = Math.min(Math.max(y, rows[0].top), rows[last].top + rows[last].height);
	let over = rows.findIndex((r) => clamped >= r.top && clamped <= r.top + r.height);
	// In the gap between two rows: it's past the earlier one.
	if (over === -1) over = rows.findIndex((r) => clamped < r.top) - 1;
	if (over === from || over < 0) return from;
	const middle = rows[over].top + rows[over].height / 2;
	if (over > from) return clamped > middle ? over : over - 1 > from ? over - 1 : from;
	return clamped < middle ? over : over + 1 < from ? over + 1 : from;
}
