/**
 * Tells `sort` and `toSorted` which of two items goes first: `a` if the result is negative, `b` if it is positive, and
 * neither if it is `0`.
 */
export type Comparator<T> = (a: T, b: T) => number;

/**
 * Values with a natural order: strings like `<` does, numbers by value, `false` before `true`, and dates from the earliest.
 *
 * The types can't catch `NaN` and invalid dates, which have no order, so filter them out before sorting.
 */
export type Comparable = string | number | boolean | Date;

/** Smallest first, or largest first. */
export type Direction = 'asc' | 'desc';

/** A way to compare values in both directions. */
export interface Order<V> {
	readonly asc: Comparator<V>;
	readonly desc: Comparator<V>;
}
