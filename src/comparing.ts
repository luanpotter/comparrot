import { natural } from './ordering.js';
import type { Comparable, Comparator, Direction, Order } from './types.js';

interface CompareTo {
	/** Compares the items themselves. */
	<T extends Comparable>(direction: Direction): Comparator<T>;
	/** Compares a value selected from each item by its natural order. */
	<T>(direction: Direction, select: (item: T) => Comparable): Comparator<T>;
	/** Compares a value selected from each item by the given order. */
	<T, V>(direction: Direction, select: (item: T) => V, order: Order<V>): Comparator<T>;
}

/** The same as `CompareTo`, for a direction that is already set. */
interface Compare {
	/** Compares the items themselves. */
	<T extends Comparable>(): Comparator<T>;
	/** Compares a value selected from each item by its natural order. */
	<T>(select: (item: T) => Comparable): Comparator<T>;
	/** Compares a value selected from each item by the given order. */
	<T, V>(select: (item: T) => V, order: Order<V>): Comparator<T>;
}

const createComparator = <T, V>(direction: Direction, select?: (item: T) => V, order?: Order<V>): Comparator<T> => {
	// without a `select` or `order`, the values are always `Comparable` (see `CompareTo`)
	const getValue = select ?? ((item: T) => item as unknown as V);
	const compare = (order ?? natural)[direction] as Comparator<V>;
	return (a, b) => compare(getValue(a), getValue(b));
};

// only allows the combinations of arguments that are safe
const compareTo: CompareTo = createComparator;

const createDirection = (direction: Direction): Compare => {
	return <T, V>(select?: (item: T) => V, order?: Order<V>) => createComparator(direction, select, order);
};

/**
 * Creates type-safe comparators for `sort` and `toSorted`.
 *
 * @example
 * users.sort(Comparing.asc(user => user.age));
 * users.sort(Comparing.by(
 *   Comparing.desc(user => user.age),
 *   Comparing.asc(user => user.name, Ordering.text()),
 * ));
 */
export const Comparing = {
	/** Smallest first. */
	asc: createDirection('asc'),

	/** Largest first. */
	desc: createDirection('desc'),

	/** The same as `asc` or `desc`, for a direction that is only known at runtime, such as in a sortable table. */
	to: compareTo,

	/**
	 * Uses each comparator in turn, until one of them tells the items apart.
	 * Items that are equal in all of them keep the order they had.
	 */
	by: <T>(...comparators: Comparator<T>[]): Comparator<T> => {
		return (a, b) => {
			for (const comparator of comparators) {
				const result = comparator(a, b);
				if (result !== 0) return result;
			}
			return 0;
		};
	},
};
