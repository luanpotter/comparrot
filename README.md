<p align="center">
  <img src="https://raw.githubusercontent.com/luanpotter/comparrot/main/docs/public/logo.svg" alt="" width="160" />
</p>

# comparrot

[![CI](https://img.shields.io/github/actions/workflow/status/luanpotter/comparrot/ci.yml?branch=main&label=CI&style=flat-square)](https://github.com/luanpotter/comparrot/actions/workflows/ci.yml?query=branch%3Amain)
[![types](https://img.shields.io/npm/types/comparrot?style=flat-square)](https://www.npmjs.com/package/comparrot)
[![license](https://img.shields.io/npm/l/comparrot?style=flat-square)](LICENSE)
[![npm](https://img.shields.io/npm/v/comparrot?style=flat-square)](https://www.npmjs.com/package/comparrot)

Clean and fully type-safe comparators for Typescript, so you never have to repeat yourself.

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
  { name: 'bob', score: 7 },
  { name: 'Cat', score: null },
  { name: 'Ana', score: 7 },
  { name: 'dan', score: 9 },
];

// by one value
users.sort(Comparing.asc(user => user.name, Ordering.text()));
// > Ana, bob, Cat, dan

// by several: highest score first, then by name
users.sort(
  Comparing.by(
    Comparing.desc(user => user.score, Ordering.nullsLast()),
    Comparing.asc(user => user.name, Ordering.text()),
  ),
);
// > dan, Ana, bob, Cat

// or the items themselves
const numbers = [10, 1, 2];
numbers.sort(Comparing.asc());
// > 1, 2, 10
```

Strings, numbers, booleans and dates can be compared as they are. Anything else, including a value that can be `null` or
`undefined`, is a compile error until you say how to order it. The types can't catch `NaN` and invalid dates, which have
no order, so filter them out first.

## Ordering

`Comparing` picks what to compare. `Ordering` is how to compare it, as the second argument of `asc` and `desc`:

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

### Lists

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
