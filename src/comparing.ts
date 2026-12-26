import { natural } from './ordering.js';
import type { Comparable, Comparator, Order } from './types.js';

interface Direction {
	/** Compares the items themselves. */
	<T extends Comparable>(): Comparator<T>;
	/** Compares a value selected from each item by its natural order. */
	<T>(select: (item: T) => Comparable): Comparator<T>;
	/** Compares a value selected from each item by the given order. */
	<T, V>(select: (item: T) => V, order: Order<V>): Comparator<T>;
}

const createDirection = (direction: keyof Order<unknown>): Direction => {
	return <T, V>(select?: (item: T) => V, order?: Order<V>): Comparator<T> => {
		// without a `select` or `order`, the values are always `Comparable` (see `Direction`)
		const getValue = select ?? ((item: T) => item as unknown as V);
		const compare = (order ?? natural)[direction] as Comparator<V>;
		return (a, b) => compare(getValue(a), getValue(b));
	};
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

	/** Uses each comparator in turn, until one of them tells the items apart. */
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
