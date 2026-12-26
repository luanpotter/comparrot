/** Tells `sort` and `toSorted` which of two items goes first. */
export type Comparator<T> = (a: T, b: T) => number;

/** Values with a natural order. */
export type Comparable = string | number | boolean | Date;

/** A way to compare values in both directions. */
export interface Order<V> {
	readonly asc: Comparator<V>;
	readonly desc: Comparator<V>;
}
