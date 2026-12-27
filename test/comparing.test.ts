import { describe, expect, it } from 'vitest';

import { type Comparator, Comparing, type Direction, Ordering } from '../src/index.js';
import { ana, bob, cat, dan, type Item, items } from './fixtures.js';

describe('asc and desc', () => {
	it('compares the items themselves', () => {
		expect([10, 1, 2].toSorted(Comparing.asc())).toEqual([1, 2, 10]);
		expect([10, 1, 2].toSorted(Comparing.desc())).toEqual([10, 2, 1]);
		expect([true, false].toSorted(Comparing.asc())).toEqual([false, true]);
	});

	it('compares dates by time', () => {
		const older = new Date('2025-01-01');
		const newer = new Date('2026-01-01');
		expect([newer, older].toSorted(Comparing.asc())).toEqual([older, newer]);
		expect(Comparing.asc<Date>()(older, new Date(older))).toBe(0);
	});

	it('compares a selected value', () => {
		expect(items.toSorted(Comparing.asc(item => item.name))).toEqual([ana, bob, cat, dan]);
		expect(items.toSorted(Comparing.desc(item => item.name))).toEqual([dan, cat, bob, ana]);
	});
});

describe('to', () => {
	it('compares the items themselves', () => {
		expect([10, 1, 2].toSorted(Comparing.to('asc'))).toEqual([1, 2, 10]);
		expect([10, 1, 2].toSorted(Comparing.to('desc'))).toEqual([10, 2, 1]);
	});

	it('compares a selected value', () => {
		expect(items.toSorted(Comparing.to('asc', item => item.name))).toEqual([ana, bob, cat, dan]);
		expect(items.toSorted(Comparing.to('desc', item => item.name))).toEqual([dan, cat, bob, ana]);
	});

	it('compares by the given order', () => {
		const sort = (direction: Direction) =>
			items.toSorted(Comparing.to(direction, item => item.score, Ordering.nullsLast()));
		expect(sort('asc')).toEqual([dan, ana, cat, bob]);
		expect(sort('desc')).toEqual([cat, dan, ana, bob]);
	});
});

describe('by', () => {
	it('uses the next comparator on ties', () => {
		const comparator: Comparator<Item> = Comparing.by(
			Comparing.desc(item => item.score, Ordering.nullsLast()),
			Comparing.asc(item => item.name),
		);
		expect(items.toSorted(comparator)).toEqual([cat, ana, dan, bob]);
	});

	it('keeps the order without comparators', () => {
		expect(items.toSorted(Comparing.by())).toEqual(items);
	});
});
