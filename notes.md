# CIT331 Lab 5 — Notes & Reflection

## Predictions (Task 1)

| Line | My prediction | Actual |
|------|---------------|--------|
| C1 | 101 | 101 |
| C2 | 102 | 102 |
| C3 | 1 | 1 |
| C4 | true | true |
| C5 | false | false |
| Order of D1 to D5 | D1, D2, D3, D5, D4 | D1, D2, D3, D5, D4 |

Other calls `makeCounter()` with its own fresh lexical environment, so `other()` starts at `1` while `nextId()` continues its own private `count` from `100`.

## Hoisting
`Uncaught ReferenceError: Cannot access 'isPass' before initialization` — Function declarations are hoisted with their body so they can be called earlier, while `const` arrow functions remain in the Temporal Dead Zone until initialized.

## this
An arrow function has no `this` of its own and inherits the outer scope, so `read()` should be written as a regular shorthand method (`read() { return this.label; }`) so `this` binds to the `broken` object.

## Objects and JSON (Task 2)

1. G2 uses `{ ...record }` which creates a new shallow copy, whereas G3 (`const same = record`) copies the object reference so both variables point to the same object in memory.
2. F2 is `undefined` because arrow functions do not bind their own `this`; changing `read` to a normal method `read() { return this.label; }` fixes it.
3. `??` (nullish coalescing) is better than `||` when `0` or `""` are valid values (such as `0` marks), because `??` only falls back on `null` or `undefined`.
4. `JSON.parse` produced a `SyntaxError` for single-quoted text.
5. `JSON.stringify()` converts JavaScript arrays/objects into JSON text for storage, and `JSON.parse()` converts that stored text back into usable JavaScript objects.

## Sorting
Sorting `records` directly without `[...records]` mutates the underlying data array in place, meaning changing the view order permanently alters the original dataset.

## Validation
Regex anchors `^` and `$` ensure the entire input matches the pattern from start to end; without `^`, invalid prefixes like `123CIT331` would falsely match.

## Storage and security
1. The hostile record failed `isValidRecord()` because its `course` field did not match the `/^[A-Z]{3,4}\d{3}$/` regex rule, so `loadRecords()` filtered it out on load.
2. Validating stored records on load (`isValidRecord`) and inserting text safely via `textContent` instead of `innerHTML` protected the app from XSS execution.
3. Client-side validation can always be bypassed using DevTools or modified requests, so a server must always re-validate incoming data.

## Bug log (Task 7)

| # | Symptom (what I saw) | Cause | Fix |
|---|----------------------|-------|-----|
| 1 | `double(4)` returned `undefined` instead of `8` | Arrow function had curly braces `{}` without a `return` keyword | Removed braces: `const double = (n) => n * 2;` |
| 2 | `sortNumbers([10, 9, 100, 1])` returned `[1,10,100,9]` | `.sort()` without a compare function sorts values as strings | Added numeric compare function: `.sort((a, b) => a - b)` |
| 3 | `isPass(50)` returned `false` instead of `true` | Used `>` instead of `>=`, excluding exact 50 | Changed comparison to `percentage >= 50` |
| 4 | `total([1, 2, 3])` returned `null` (`NaN`) | Loop `i <= numbers.length` read one index past the end (`undefined`) | Changed loop condition to `i < numbers.length` |
| 5 | `average([])` threw `Reduce of empty array with no initial value` | `.reduce()` crashes on an empty array without an initial value | Returned `0` if empty and passed `0` as initial value |
| 6 | `removeId` kept all items and changed their IDs to `1` | Used assignment `=` instead of inequality `!==` | Changed `item.id = id` to `item.id !== id` |
| 7 | `cheapNames` returned `undefined` instead of `["Tea"]` | `.forEach()` returns `undefined` instead of a new array | Replaced `.forEach(...)` with `.map(i => i.name)` |
| 8 | `withMarks` mutated `r.obtained` to `9` as well | `const copy = record` copied the reference instead of cloning | Used spread syntax: `return { ...record, obtained: marks };` |
| 9 | `parseOrEmpty("not json")` crashed with `SyntaxError` | `JSON.parse()` throws an uncaught error on invalid JSON | Wrapped `JSON.parse(text)` in `try...catch` and returned `[]` |
| 10 | `isCourseCode("CIT3315")` returned `true` instead of `false` | Regex lacked `^` and `$` anchors, matching partial strings | Added anchors: `/^[A-Z]{3}\d{3}$/` |
https://fatimapervaiz622-pixel.github.io/cit331-lab5-marks-tracker/