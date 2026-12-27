<p align="center">
  <img src="https://raw.githubusercontent.com/luanpotter/comparrot/main/docs/public/logo.svg" alt="" width="160" />
</p>

# comparrot

[![CI](https://img.shields.io/github/actions/workflow/status/luanpotter/comparrot/ci.yml?branch=main&label=CI&style=flat-square)](https://github.com/luanpotter/comparrot/actions/workflows/ci.yml?query=branch%3Amain)
[![types](https://img.shields.io/npm/types/comparrot?style=flat-square)](https://www.npmjs.com/package/comparrot)
[![license](https://img.shields.io/npm/l/comparrot?style=flat-square)](LICENSE)
[![npm](https://img.shields.io/npm/v/comparrot?style=flat-square)](https://www.npmjs.com/package/comparrot)
[![docs](https://img.shields.io/badge/docs-luan.xyz-blue?style=flat-square)](https://luan.xyz/projects/comparrot/)

Clean and fully type-safe comparators for TypeScript, so you never have to repeat yourself.

## Install

```bash
npm install comparrot
# or
bun add comparrot
```

## Usage

Pass a `Comparator` to the native `sort`, or to `toSorted` (Node 20+) to get a sorted copy instead:

```ts
import { Comparing, Ordering } from 'comparrot';

const users = [
  { name: 'bob', score: 7, joined: new Date('2026-03-01'), roles: ['editor'] },
  { name: 'Cat', score: null, joined: new Date('2026-01-01'), roles: ['viewer'] },
  { name: 'Ana', score: 7, joined: new Date('2026-04-01'), roles: ['editor', 'admin'] },
  { name: 'dan', score: 9, joined: new Date('2026-02-01'), roles: ['editor'] },
];

// by one value: earliest first
users.sort(Comparing.asc(user => user.joined));
// > Cat, dan, bob, Ana

// by something computed: admins first; otherwise stable
users.sort(Comparing.desc(user => user.roles.includes('admin')));
// > Ana, Cat, dan, bob

// in a specific order: alphabetical, regardless of case
users.sort(Comparing.asc(user => user.name, Ordering.text()));
// > Ana, bob, Cat, dan

// by several values: highest score first, then by name
users.sort(
  Comparing.by(
    Comparing.desc(user => user.score, Ordering.nullsLast()),
    Comparing.asc(user => user.name, Ordering.text()),
  ),
);
// > dan, Ana, bob, Cat
```

Strings, numbers, booleans and dates can be compared as they are. Anything else, including a value that can be `null` or
`undefined`, is a compile error until you say how to order it. The types can't catch `NaN` and invalid dates, which have
no order, so filter them out first.

## Direction

`asc` is smallest first, and `desc` is largest first. When you only know which one at runtime, such as in a table that
is sorted by clicking on its headers, use `to`:

```ts
import { Comparing, type Direction, Ordering } from 'comparrot';

type User = { name: string; score: number | null };

const sortByScore = (users: User[], direction: Direction) =>
  users.sort(Comparing.to(direction, user => user.score, Ordering.nullsLast()));
```

`Direction` is just `'asc' | 'desc'`. The users without a score stay last in both.

## Ordering

`Comparing` picks what to compare. `Ordering` is how to compare it, as the last argument of `asc`, `desc`, and `to`:

| Order                            | What it does                                                         |
| -------------------------------- | -------------------------------------------------------------------- |
| `Ordering.text(locale, options)` | Alphabetical, like in a dictionary: `a`, `B`, `é`, `f`               |
| `Ordering.nullsFirst(order)`     | Puts `null` and `undefined` first, and the rest by `order`, if given |
| `Ordering.nullsLast(order)`      | Puts `null` and `undefined` last, and the rest by `order`, if given  |
| `Ordering.list(values)`          | The order of a list, such as `['S', 'M', 'L']`                       |
| `Ordering.from(compare)`         | Your own, from a function that compares two values, smallest first   |

### Text

By default, strings are ordered like `<` does, with all capitals first and accents last: `B`, `a`, `f`, `é`. Use
`Ordering.text()` for anything that people will read: `a`, `B`, `é`, `f`.

It uses the locale of the runtime, which can differ between a server and a browser. To choose it, pass the same
arguments as for
[`Intl.Collator`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Collator/Collator):

```ts
import { Comparing, Ordering } from 'comparrot';

const files = ['file 10', 'File 2', 'file 1'];
files.sort(Comparing.asc(file => file, Ordering.text('en', { numeric: true })));
// > file 1, File 2, file 10
```

### `null` and `undefined`

`nullsFirst` and `nullsLast` treat `null` and `undefined` the same, and put them in the same place in both `asc` and
`desc`.

This works for any value you select, such as `user.score`. The one exception is when the items of the array are
themselves `undefined`, as in `[3, undefined, 1]`: JavaScript always puts those last, even with `nullsFirst`.

### By List Index

For values with an order of their own, such as sizes or priorities, use `Ordering.list` with them from smallest to
largest:

```ts
import { Comparing, Ordering } from 'comparrot';

type Shirt = { size: 'S' | 'M' | 'L' | null };

const shirts: Shirt[] = [{ size: 'L' }, { size: null }, { size: 'S' }, { size: 'M' }];
const bySize = Ordering.list(['S', 'M', 'L']);

shirts.sort(Comparing.desc(shirt => shirt.size, Ordering.nullsLast(bySize)));
// > L, M, S, null
```

Leaving a size out of that list is a compile error. If you don't know all the possible values, use `list<string>`: the
ones that are not listed count as the largest, so they go last in `asc` and first in `desc`.

## Reusing a comparator

Inside `sort` and `toSorted`, the type of the items is inferred. Anywhere else, provide it:

```ts
import { Comparing, type Comparator } from 'comparrot';

type User = { name: string; age: number };

const byAge: Comparator<User> = Comparing.asc(user => user.age);
const byAgeAndName = Comparing.by<User>(
  byAge,
  Comparing.asc(user => user.name),
);
```
