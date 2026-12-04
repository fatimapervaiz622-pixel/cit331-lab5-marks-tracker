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

---

## Task 1 Observations: Functions & Closures
- **Declarations vs. Expressions vs. Arrow Functions:** Function declarations (`function percent()`) are hoisted and can be called before they appear in the file, whereas function expressions and arrow functions (`const isPass = ...`) are not hoisted.
- **Closures:** Each call to `makeCounter()` creates an independent lexical environment, so `nextId()` (`101, 102`) and `other()` (`1`) maintain separate `count` states.
- **Timers & Event Loop:** `setTimeout` schedules its callback asynchronously, allowing synchronous code (`D5`) to execute before `D4`.

## Task 2 Observations: Objects, `this`, & JSON
- **`this` in Methods vs. Arrow Functions:** Regular methods (`student.addMark`) bind `this` to the calling object and allow method chaining (`return this`). Arrow functions (`broken.read`) inherit lexical `this` (the global scope), so `this.label` evaluates to `undefined`.
- **Reference vs. Shallow Copy:** Assigning `const same = record` copies the object reference (mutating `same` changes `record`), whereas `{ ...record }` creates a shallow copy.
- **Nullish Coalescing (`??`) vs. Logical OR (`||`):** `0 || "default"` treats `0` as falsy and returns `"default"`, whereas `0 ?? "default"` only falls back on `null` or `undefined`, returning `0`.
- **JSON Safety:** Invalid JSON syntax throws a `SyntaxError`, which is safely handled using `try...catch`.

## Task 3 Observations: Array Methods
- **`map`, `filter`, `reduce`:** `map()` transforms every element into a new array of equal length; `filter()` selects a matching subset; `reduce()` aggregates elements into a single summary value or grouped dictionary.
- **Non-Mutating Sort:** Calling `.sort()` directly mutates the array in place. Cloning first (`[...sampleData].sort(...)`) keeps `sampleData` in its original order.

## Task 6 Reflection: Marks Tracker Architecture
- **State & Persistence:** Storing records in a single `records` array synced with `localStorage` via `JSON.stringify` and `JSON.parse` keeps the UI and browser storage consistent across page reloads.
- **Security & Validation:** Form validation prevents invalid or out-of-range marks (`obtained > total`), and `escapeHtml()` prevents XSS injection when rendering user-entered course codes.