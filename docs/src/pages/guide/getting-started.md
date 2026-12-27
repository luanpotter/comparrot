---
layout: ../../layouts/Layout.astro
title: Getting Started
description: Install comparrot, and create and combine comparators.
---

## Install

```bash
npm install comparrot
# or
bun add comparrot
```

## Comparators

A `Comparator` is what `sort` and `toSorted` take: a function that tells which of two items goes first.

```ts
type Comparator<T> = (a: T, b: T) => number;
```

The result is negative if `a` goes first, positive if `b` does, and `0` if they are equal. By hand (using the type), you
would write it as:

```ts
import type { Comparator } from 'comparrot';

type User = { name: string; age: number };

const byAge: Comparator<User> = (a, b) => a.age - b.age;
```

This names the value twice, is easy to get backwards, and only works for numbers.

## Comparing

With `Comparing`, you only say which value to compare. `asc` puts the smallest first, and `desc` the largest:

```ts
import { Comparing } from 'comparrot';

const users = [
  { name: 'Bob', age: 30 },
  { name: 'Ana', age: 25 },
  { name: 'Cat', age: 41 },
];

users.sort(Comparing.asc(user => user.age));
// > Ana, Bob, Cat

users.sort(Comparing.desc(user => user.name));
// > Cat, Bob, Ana
```

The value can be a string, number, boolean, or date, and it can be computed. To compare the items themselves, leave it
out:

```ts
import { Comparing } from 'comparrot';

const numbers = [10, 9, 1];

numbers.sort(Comparing.asc());
// > 1, 9, 10
```

If the direction is only known at runtime, such as in a [sortable table](../../examples/#sortable-table), pass it to
`Comparing.to`:

```ts
import { Comparing, type Direction } from 'comparrot';

type User = { name: string; age: number };

const sortByAge = (users: User[], direction: Direction) => users.sort(Comparing.to(direction, user => user.age));
```

## Combining

`Comparing.by` makes one comparator out of several. Each one only decides between items that are equal in the ones
before it:

```ts
import { Comparing } from 'comparrot';

const users = [
  { name: 'Cat', age: 30 },
  { name: 'Ana', age: 25 },
  { name: 'Bob', age: 30 },
];

users.sort(
  Comparing.by(
    Comparing.desc(user => user.age),
    Comparing.asc(user => user.name),
  ),
);
// > Bob, Cat, Ana
```

## Reusing

Inside `sort`, the type of the items is inferred. To keep a comparator in a variable, provide it:

```ts
import { type Comparator, Comparing } from 'comparrot';

type User = { name: string; age: number };

const byName: Comparator<User> = Comparing.asc(user => user.name);
const byAgeAndName = Comparing.by<User>(
  Comparing.desc(user => user.age),
  byName,
);
```

They are all plain functions, so you can also combine them with the ones you already have.
