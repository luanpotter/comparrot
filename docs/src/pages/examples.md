---
layout: ../layouts/Layout.astro
title: Examples
description: Common sorts, ready to copy.
---

Common usage examples, ready to apply. They all work with `sort`, which changes the array, and `toSorted`, which returns
a copy.

## Sortable Table

Keep one entry per column, and pass it the direction that the user picked:

```ts
import { type Comparator, Comparing, type Direction, Ordering } from 'comparrot';

type User = { name: string; score: number | null; joined: Date };
type Columns = Record<string, (direction: Direction) => Comparator<User>>;

const columns = {
  name: direction => Comparing.to(direction, user => user.name, Ordering.text()),
  score: direction => Comparing.to(direction, user => user.score, Ordering.nullsLast()),
  joined: direction => Comparing.to(direction, user => user.joined),
} satisfies Columns;

const sortUsers = (users: User[], column: keyof typeof columns, direction: Direction) =>
  users.toSorted(columns[column](direction));
```

Users without a score stay at the bottom of the table in both directions.

## Leaderboard

Highest score first, and then by name for the ones that are tied:

```ts
import { Comparing, Ordering } from 'comparrot';

const players = [
  { name: 'bob', score: 7 },
  { name: 'Ana', score: 7 },
  { name: 'dan', score: 9 },
];

players.sort(
  Comparing.by(
    Comparing.desc(player => player.score),
    Comparing.asc(player => player.name, Ordering.text()),
  ),
);
// > dan, Ana, bob
```

## Priorities

For values with an order of their own, list them from smallest to largest:

```ts
import { Comparing, Ordering } from 'comparrot';

type Issue = { id: number; priority: 'low' | 'medium' | 'high' };

const issues: Issue[] = [
  { id: 1, priority: 'medium' },
  { id: 2, priority: 'high' },
  { id: 3, priority: 'low' },
];

issues.sort(Comparing.desc(issue => issue.priority, Ordering.list(['low', 'medium', 'high'])));
// > 2, 1, 3
```

If you add another priority to the type, this stops compiling until you add it to the list too.

## Dates and Booleans

Both can be compared as they are. `false` goes before `true`:

```ts
import { Comparing } from 'comparrot';

const posts = [
  { id: 1, isPinned: false, date: new Date('2026-01-01') },
  { id: 2, isPinned: false, date: new Date('2026-06-01') },
  { id: 3, isPinned: true, date: new Date('2025-01-01') },
];

// pinned first, then the newest
posts.sort(
  Comparing.by(
    Comparing.desc(post => post.isPinned),
    Comparing.desc(post => post.date),
  ),
);
// > 3, 2, 1
```

## File Names and Versions

With `numeric`, the numbers inside a text are compared as numbers:

```ts
import { Comparing, Ordering } from 'comparrot';

const versions = ['1.10.0', '1.9.0', '1.2.0'];

versions.sort(Comparing.asc(version => version, Ordering.text('en', { numeric: true })));
// > 1.2.0, 1.9.0, 1.10.0
```

## Nested and Optional Values

Select anything you can reach from the item. If it may not be there, say where it goes:

```ts
import { Comparing, Ordering } from 'comparrot';

type Person = { name: string; address?: { city: string } };

const people: Person[] = [
  { name: 'Ana' },
  { name: 'Bob', address: { city: 'Rome' } },
  { name: 'Cat', address: { city: 'Lima' } },
];

people.sort(Comparing.asc(person => person.address?.city, Ordering.nullsLast(Ordering.text())));
// > Cat, Bob, Ana
```

## Your Own Order

For types that have no order here, such as `bigint`, write how to compare two values, smallest first. It works
everywhere the others do, and you only have to write it once:

```ts
import { Comparing, Ordering } from 'comparrot';

const byBigInt = Ordering.from<bigint>((a, b) => (a < b ? -1 : a > b ? 1 : 0));

const accounts = [{ balance: 5n }, { balance: null }, { balance: 20n }];

accounts.sort(Comparing.desc(account => account.balance, Ordering.nullsLast(byBigInt)));
// > 20n, 5n, null
```
