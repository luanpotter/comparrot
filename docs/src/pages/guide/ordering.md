---
layout: ../../layouts/Layout.astro
title: Ordering
description: Choose how values are compared.
---

## Orders

`Comparing` picks which value to compare. An `Order` is how to compare it, in both directions:

```ts
import type { Comparator } from 'comparrot';

interface Order<V> {
  readonly asc: Comparator<V>;
  readonly desc: Comparator<V>;
}
```

Strings, numbers, booleans, and dates have a natural order, which is used by default. For anything else, or to change
it, pass an `Order` as the last argument of `asc`, `desc`, or `to`. `Ordering` has the common ones.

> Why have both, if `desc` could just be `asc` reversed? Because some orders are not symmetric: with
> [`nullsLast`](#missing-values), the values are reversed, but `null` stays last in both.

## Text

The natural order of strings has all capitals first and accents last. For anything that people will read, use
`Ordering.text()`:

```ts
import { Comparing, Ordering } from 'comparrot';

const letters = ['f', 'é', 'a', 'B'];

letters.sort(Comparing.asc());
// > B, a, f, é

letters.sort(Comparing.asc(letter => letter, Ordering.text()));
// > a, B, é, f
```

It also takes a locale and options, for example to compare the
[numbers inside a text](../../examples/#file-names-and-versions).

## Missing Values

A value that can be `null` or `undefined` is a compile error, until you say where those go with `Ordering.nullsFirst` or
`Ordering.nullsLast`. They stay there in both directions:

```ts
import { Comparing, Ordering } from 'comparrot';

const users = [
  { name: 'Ana', score: 7 },
  { name: 'Bob', score: null },
  { name: 'Cat', score: 9 },
];

users.sort(Comparing.asc(user => user.score, Ordering.nullsLast()));
// > Ana, Cat, Bob

users.sort(Comparing.desc(user => user.score, Ordering.nullsLast()));
// > Cat, Ana, Bob
```

## By List Index

For values with an order of their own, such as sizes or priorities, use `Ordering.list` with them from smallest to
largest:

```ts
import { Comparing, Ordering } from 'comparrot';

type Shirt = { size: 'S' | 'M' | 'L' };

const shirts: Shirt[] = [{ size: 'L' }, { size: 'S' }, { size: 'M' }];

shirts.sort(Comparing.asc(shirt => shirt.size, Ordering.list(['S', 'M', 'L'])));
// > S, M, L
```

Leaving a size out of that list is a compile error. It works the same with an `enum`.

## Creating

`Ordering.from` turns a `Comparator` into an `Order`. Write it with the smallest first, and `desc` will be the reverse:

```ts
import { Comparing, Ordering } from 'comparrot';

const byLength = Ordering.from<string>((a, b) => a.length - b.length);

const words = ['parrot', 'owl', 'crow'];

words.sort(Comparing.desc(word => word, byLength));
// > parrot, crow, owl
```

## Combining

`nullsFirst` and `nullsLast` can take another order, for the values that are not missing:

```ts
import { Comparing, Ordering } from 'comparrot';

type Shirt = { size: 'S' | 'M' | 'L' | null };

const shirts: Shirt[] = [{ size: null }, { size: 'S' }, { size: 'L' }];
const bySize = Ordering.list(['S', 'M', 'L']);

shirts.sort(Comparing.desc(shirt => shirt.size, Ordering.nullsLast(bySize)));
// > L, S, null
```

An order only knows about the values, not the items they come from, so you can use `bySize` for anything with a size.
