import type { Comparable, Comparator, Order } from './types.js';

type Missing = null | undefined;

interface MissingPlacement {
	/** Compares the other values by their natural order. */
	(): Order<Comparable | null | undefined>;
	/** Compares the other values by the given order. */
	<V>(order: Order<V>): Order<V | null | undefined>;
}

const createOrder = <V>(compare: Comparator<V>): Order<V> => {
	return { asc: compare, desc: (a, b) => compare(b, a) };
};

/** The order used when none is given. Internal: not exported by the library. */
export const natural = createOrder<Comparable>((a, b) => {
	if (a < b) return -1;
	if (a > b) return 1;
	return 0;
});

const isMissing = (value: unknown): value is Missing => value === null || value === undefined;

const createMissingPlacement = (missingFirst: boolean): MissingPlacement => {
	const place = <V>(compare: Comparator<V>): Comparator<V | Missing> => {
		return (a, b) => {
			if (isMissing(a) && isMissing(b)) return 0;
			if (isMissing(a)) return missingFirst ? -1 : 1;
			if (isMissing(b)) return missingFirst ? 1 : -1;
			return compare(a, b);
		};
	};
	return <V>(order?: Order<V>): Order<V | Missing> => {
		// without an `order`, the values are always `Comparable` (see `MissingPlacement`)
		const { asc, desc } = (order ?? natural) as Order<V>;
		return { asc: place(asc), desc: place(desc) };
	};
};

const createListOrder = <const V>(values: readonly V[]): Order<V> => {
	const positions = new Map(values.map((value, index) => [value, index] as const));
	const unlisted = values.length;
	const getPosition = (value: V): number => positions.get(value) ?? unlisted;
	return createOrder((a, b) => getPosition(a) - getPosition(b));
};

const createTextOrder = (locale?: Intl.LocalesArgument, options?: Intl.CollatorOptions): Order<string> => {
	return createOrder(new Intl.Collator(locale, options).compare);
};

// collators are slow to create, so the most common one is shared
const defaultTextOrder = createTextOrder();

/**
 * Creates orders: how to compare the values selected by `Comparing.asc` and `Comparing.desc`.
 *
 * @example
 * users.sort(Comparing.asc(user => user.name, Ordering.text()));
 * users.sort(Comparing.desc(user => user.score, Ordering.nullsLast()));
 */
export const Ordering = {
	/** Creates an order from a function that compares two values, smallest first. `desc` is the reverse of it. */
	from: createOrder,

	/**
	 * The order of the given list, from smallest to largest, e.g. `['S', 'M', 'L']`. Leaving out a possible value is a
	 * compile error.
	 *
	 * If you don't know all the possible values, use `list<string>`. The ones that are not listed count as the largest, so
	 * they go last in `asc` and first in `desc`.
	 */
	list: createListOrder,

	/**
	 * Alphabetical order, like in a dictionary: `a`, `B`, `é`, `f` rather than `B`, `a`, `f`, `é`.
	 * Accents, and then case, only matter between texts that are otherwise the same.
	 *
	 * Uses the locale of the runtime, which can differ between a server and a browser, unless given another one. The
	 * options are the ones of `Intl.Collator`.
	 */
	text: (locale?: Intl.LocalesArgument, options?: Intl.CollatorOptions): Order<string> => {
		return locale === undefined && options === undefined ? defaultTextOrder : createTextOrder(locale, options);
	},

	/**
	 * Accepts `null` and `undefined`, and puts them first in both directions.
	 *
	 * If the items of the array are themselves `undefined`, as in `[3, undefined, 1]`, JavaScript always puts those last.
	 */
	nullsFirst: createMissingPlacement(true),

	/** Accepts `null` and `undefined`, and puts them last in both directions. */
	nullsLast: createMissingPlacement(false),
};
