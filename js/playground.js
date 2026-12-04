// playground.js: practice functions and objects.
// show() prints a result on the page and in the Console.
const out = document.querySelector("#out");
 
function show(label, value) {
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  out.textContent += label + ": " + text + "\n";
  console.log(label, value);
}

// ---------- A. Three ways to write a function ----------
function percent(obtained, total) {
  return (obtained / total) * 100;
}
 
const letter = function (pct) {
  if (pct >= 85) return "A";
  if (pct >= 70) return "B";
  if (pct >= 60) return "C";
  if (pct >= 50) return "D";
  return "F";
};
 
const isPass = (pct) => pct >= 50;
 
show("A1 percent(42, 50)", percent(42, 50));
show("A2 letter(84)", letter(84));
show("A3 isPass(49)", isPass(49));

// ---------- B. Default and rest parameters ----------
function describe(course, type = "Quiz", ...notes) {
  const extra = notes.length > 0 ? " (" + notes.join(", ") + ")" : "";
  return `${course} ${type}${extra}`;
}
 
function sumAll(...numbers) {
  let total = 0;
  for (const n of numbers) total += n;
  return total;
}
 
show("B1", describe("CIT331"));
show("B2", describe("CIT331", "Midterm"));
show("B3", describe("CIT331", "Lab", "late", "bonus"));
show("B4", sumAll(10, 20, 30));

// ---------- C. Closures and function factories ----------
function makeCounter(start = 0) {
  let count = start;
  return () => ++count;
}
 
const nextId = makeCounter(100);
show("C1", nextId());
show("C2", nextId());
const other = makeCounter();
show("C3", other());
 
function passMark(mark) {
  return (pct) => pct >= mark;
}
 
const passUni = passMark(50);
const passHonours = passMark(80);
show("C4", passUni(65));
show("C5", passHonours(65));

// ---------- D. Callbacks and timers ----------
function repeat(times, action) {
  for (let i = 0; i < times; i++) {
    action(i);
  }
}
 
repeat(3, (i) => show("D" + (i + 1), "round " + i));
 
setTimeout(() => show("D4", "this runs later"), 1000);
show("D5", "this runs first");