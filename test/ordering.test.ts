import { describe, expect, it } from 'vitest';

import { Comparing, Ordering } from '../src/index.js';
import { ana, bob, cat, dan, items } from './fixtures.js';

describe('text', () => {
	it('compares text regardless of case', () => {
		const words = ['b', 'C', 'é', 'f', 'a'];
		expect(words.toSorted(Comparing.asc())).toEqual(['C', 'a', 'b', 'f', 'é']);
		expect(words.toSorted(Comparing.asc(word => word, Ordering.text()))).toEqual(['a', 'b', 'C', 'é', 'f']);
		expect(words.toSorted(Comparing.desc(word => word, Ordering.text()))).toEqual(['f', 'é', 'C', 'b', 'a']);
	});

	it('uses the given locale', () => {
		const words = ['z', 'ä', 'a'];
		expect(words.toSorted(Comparing.asc(word => word, Ordering.text('de')))).toEqual(['a', 'ä', 'z']);
		expect(words.toSorted(Comparing.asc(word => word, Ordering.text('sv')))).toEqual(['a', 'z', 'ä']);
	});

	it('uses the given options', () => {
		const files = ['file 10', 'file 2'];
		const numeric = Ordering.text(undefined, { numeric: true });
		expect(files.toSorted(Comparing.asc(file => file, Ordering.text()))).toEqual(['file 10', 'file 2']);
		expect(files.toSorted(Comparing.asc(file => file, numeric))).toEqual(['file 2', 'file 10']);
	});
});

describe('from', () => {
	it('compares by a custom order', () => {
		const words = ['ccc', 'a', 'bb'];
		const byLength = Ordering.from<string>((a, b) => a.length - b.length);
		expect(words.toSorted(Comparing.asc(word => word, byLength))).toEqual(['a', 'bb', 'ccc']);
		expect(words.toSorted(Comparing.desc(word => word, byLength))).toEqual(['ccc', 'bb', 'a']);
	});
});

describe('list', () => {
	it('compares by the order of a list', () => {
		const sizes: ('S' | 'M' | 'L')[] = ['L', 'S', 'M'];
		const order = Ordering.list(['S', 'M', 'L']);
		expect(sizes.toSorted(Comparing.asc(size => size, order))).toEqual(['S', 'M', 'L']);
		expect(sizes.toSorted(Comparing.desc(size => size, order))).toEqual(['L', 'M', 'S']);
	});

	it('treats values that are not in the list as the largest, and equal to each other', () => {
		const sizes = ['Y', 'L', 'X', 'S'];
		const order = Ordering.list<string>(['S', 'M', 'L']);
		expect(sizes.toSorted(Comparing.asc(size => size, order))).toEqual(['S', 'L', 'Y', 'X']);
		expect(sizes.toSorted(Comparing.desc(size => size, order))).toEqual(['Y', 'X', 'L', 'S']);
	});
});

describe('nullsFirst and nullsLast', () => {
	it('places missing values regardless of the direction', () => {
		const { asc, desc } = Comparing;
		const { nullsFirst, nullsLast } = Ordering;
		expect(items.toSorted(asc(item => item.score, nullsLast()))).toEqual([dan, ana, cat, bob]);
		expect(items.toSorted(desc(item => item.score, nullsLast()))).toEqual([cat, dan, ana, bob]);
		expect(items.toSorted(asc(item => item.score, nullsFirst()))).toEqual([bob, dan, ana, cat]);
		expect(items.toSorted(desc(item => item.score, nullsFirst()))).toEqual([bob, cat, dan, ana]);
	});

	it('compares the other values by the given order', () => {
		const order = Ordering.nullsLast(Ordering.text());
		expect(items.toSorted(Comparing.asc(item => item.nickname, order))).toEqual([dan, ana, bob, cat]);
		expect(items.toSorted(Comparing.desc(item => item.nickname, order))).toEqual([bob, ana, dan, cat]);
	});
});
