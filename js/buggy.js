// buggy.js: ten functions, each with ONE bug. Fix them so every test passes.
// The tests are at the bottom. Edit only the functions above the line.

// Bug 1
const double = (n) => n * 2;
 
// Bug 2
function sortNumbers(numbers) {
  return [...numbers].sort((a, b) => a - b);
}
 
// Bug 3
function isPass(percentage) {
  return percentage >= 50;
}
 
// Bug 4
function total(numbers) {
  let sum = 0;
  for (let i = 0; i < numbers.length; i++) {
    sum += numbers[i];
  }
  return sum;
}
 
// Bug 5
function average(numbers) {
  if (numbers.length === 0) return 0;
  return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
}
 
// Bug 6
function removeId(list, id) {
  return list.filter(item => item.id !== id);
}
 
// Bug 7
function cheapNames(items) {
  return items.filter(i => i.price < 100).map(i => i.name);
}
 
// Bug 8
function withMarks(record, marks) {
  return { ...record, obtained: marks };
}
 
// Bug 9
function parseOrEmpty(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    return [];
  }
}
 
// Bug 10
function isCourseCode(code) {
  return /^[A-Z]{3}\d{3}$/.test(code);
}

// ---------------- Tests: do not edit below this line ----------------
const tests = [
  { name: "double(4)", run: () => double(4), expect: 8 },
  {
    name: "sortNumbers([10, 9, 100, 1])",
    run: () => sortNumbers([10, 9, 100, 1]),
    expect: [1, 9, 10, 100],
  },
  { name: "isPass(50)", run: () => isPass(50), expect: true },
  { name: "total([1, 2, 3])", run: () => total([1, 2, 3]), expect: 6 },
  { name: "average([]) must not crash", run: () => average([]), expect: 0 },
  {
    name: "removeId([{id:1},{id:2}], 1)",
    run: () => removeId([{ id: 1 }, { id: 2 }], 1),
    expect: [{ id: 2 }],
  },
  {
    name: "cheapNames under Rs 100",
    run: () => cheapNames([
      { name: "Tea", price: 80 },
      { name: "Karahi", price: 1450 },
    ]),
    expect: ["Tea"],
  },
  {
    name: "withMarks keeps the original unchanged",
    run: () => {
      const r = { obtained: 5 };
      const c = withMarks(r, 9);
      return [c.obtained, r.obtained];
    },
    expect: [9, 5],
  },
  {
    name: 'parseOrEmpty("not json")',
    run: () => parseOrEmpty("not json"),
    expect: [],
  },
  {
    name: 'isCourseCode("CIT3315") must be false',
    run: () => [isCourseCode("CIT331"), isCourseCode("CIT3315")],
    expect: [true, false],
  },
];