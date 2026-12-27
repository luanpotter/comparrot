/** What must not compile. The type-check does the testing: it fails if a `@ts-expect-error` has no error under it. */

import { describe, it } from 'vitest';

import { Comparing, Ordering } from '../src/index.js';

type Item = { name: string; score: number | null; nickname?: string; tags: string[] };

describe('types', () => {
	it('rejects items that are not comparable', () => {
		// @ts-expect-error an object has no natural order
		Comparing.asc<Item>();
		// @ts-expect-error neither does a missing value
		Comparing.desc<number | null>();
	});

	it('rejects selected values that are not comparable, without an order', () => {
		// @ts-expect-error the score can be null
		Comparing.asc((item: Item) => item.score);
		// @ts-expect-error the nickname can be undefined
		Comparing.desc((item: Item) => item.nickname);
		// @ts-expect-error an array has no natural order
		Comparing.asc((item: Item) => item.tags);
	});

	it('rejects the same with a direction', () => {
		// @ts-expect-error an object has no natural order
		Comparing.to<Item>('asc');
		// @ts-expect-error the score can be null
		Comparing.to('asc', (item: Item) => item.score);
		// @ts-expect-error text does not accept missing values by itself
		Comparing.to('asc', (item: Item) => item.nickname, Ordering.text());
	});

	it('rejects an unknown direction', () => {
		// @ts-expect-error it is neither asc nor desc
		Comparing.to('up', (item: Item) => item.name);
	});

	it('rejects an order for another type of value', () => {
		// @ts-expect-error text does not accept missing values by itself
		Comparing.asc((item: Item) => item.nickname, Ordering.text());
		// @ts-expect-error the score is not a string
		Comparing.asc((item: Item) => item.score, Ordering.nullsLast(Ordering.text()));
	});

	it('rejects a list that may not have all the values', () => {
		// @ts-expect-error L is not in the list
		Comparing.asc((size: 'S' | 'M' | 'L') => size, Ordering.list(['S', 'M']));
		// @ts-expect-error it can be any string
		Comparing.asc((item: Item) => item.name, Ordering.list(['S', 'M']));
	});
});
