// app.js: the Marks Tracker page (DOM code). Calculations live in calc.js.
const body = document.querySelector("#records-body");
const emptyMessage = document.querySelector("#empty-message");
const courseSelect = document.querySelector("#filter-course");
const sortSelect = document.querySelector("#sort-by");
 
let records = loadRecords() ?? [...sampleData];   // saved data, or a copy of the sample
const view = { course: "all", sort: "newest" };
 
// ---------- Filtering and sorting ----------
const sorters = {
  newest:  (a, b) => b.date.localeCompare(a.date),
  highest: (a, b) => percent(b.obtained, b.total) - percent(a.obtained, a.total),
  lowest:  (a, b) => percent(a.obtained, a.total) - percent(b.obtained, b.total),
  course:  (a, b) => a.course.localeCompare(b.course) || b.date.localeCompare(a.date),
};
 
function visibleRecords() {
  const list = view.course === "all"
    ? [...records]
    : records.filter(r => r.course === view.course);
  return list.sort(sorters[view.sort]);
}
 
// ---------- Drawing the page from the data ----------
function makeCell(text) {
  const td = document.createElement("td");
  td.textContent = text;                 // text only: safe
  return td;
}
 
function renderRow(record) {
  const pct = percent(record.obtained, record.total);
 
  const gradeCell = document.createElement("td");
  const badge = document.createElement("span");
  badge.className = "badge";
  badge.dataset.grade = letterGrade(pct);
  badge.textContent = letterGrade(pct);
  gradeCell.append(badge);
 
  const actionCell = document.createElement("td");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "remove";
  button.dataset.id = record.id;
  button.textContent = "Remove";
  button.setAttribute("aria-label", `Remove ${record.course} ${record.type}`);
  actionCell.append(button);
 
  const tr = document.createElement("tr");
  tr.append(
    makeCell(record.course),
    makeCell(record.type),
    makeCell(`${record.obtained}/${record.total}`),
    makeCell(pct.toFixed(1) + "%"),
    gradeCell,
    makeCell(record.date),
    actionCell
  );
  return tr;
}
 
function renderStats(list) {
  const s = summarise(list);
  document.querySelector("#stat-count").textContent = s.count;
  document.querySelector("#stat-average").textContent = s.average.toFixed(1) + "%";
  document.querySelector("#stat-best").textContent = s.best.toFixed(1) + "%";
  document.querySelector("#stat-passed").textContent = s.passed;
}
 
function renderCourseOptions() {
  const courses = [...new Set(records.map(r => r.course))].sort();
  if (view.course !== "all" && !courses.includes(view.course)) {
    view.course = "all";
  }
  courseSelect.innerHTML = '<option value="all">All courses</option>';
  courses.forEach(code => {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = code;
    courseSelect.append(option);
  });
  courseSelect.value = view.course;
}
 
function render() {
  renderCourseOptions();
  const list = visibleRecords();
  body.innerHTML = "";
  list.forEach(r => body.append(renderRow(r)));
  emptyMessage.hidden = list.length > 0;
  renderStats(list);
}
 
// ---------- Controls ----------
courseSelect.addEventListener("change", () => {
  view.course = courseSelect.value;
  render();
});
 
sortSelect.addEventListener("change", () => {
  view.sort = sortSelect.value;
  render();
});
 
// ---------- The form ----------
const form = document.querySelector("#record-form");
const formMessage = document.querySelector("#form-message");
const fields = ["course", "type", "obtained", "total", "date"];
 
function showError(field, message) {
  const input = form.elements[field];
  document.querySelector("#" + field + "-error").textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
}
 
function nextId() {
  return records.reduce((max, r) => Math.max(max, r.id), 0) + 1;
}
 
fields.forEach(field => {
  form.elements[field].addEventListener("blur", () => {
    showError(field, rules[field](form.elements[field].value));
  });
});
 
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
 
  const errors = validateRecord(data);
  fields.forEach(field => showError(field, errors[field] ?? ""));
 
  const firstBad = fields.find(field => errors[field]);
  if (firstBad) {
    formMessage.textContent = "";
    form.elements[firstBad].focus();
    return;
  }
 
  records.push({
    id: nextId(),
    course: data.course.trim().toUpperCase(),
    type: data.type,
    obtained: Number(data.obtained),
    total: Number(data.total),
    date: data.date,
  });
 
  saveRecords(records);
  form.reset();
  formMessage.textContent = "Record added.";
  render();
});
 
// ---------- Remove, clear, export and import ----------
body.addEventListener("click", (event) => {
  const button = event.target.closest(".remove");
  if (!button) return;
  const id = Number(button.dataset.id);
  records = records.filter(r => r.id !== id);
  saveRecords(records);
  render();
});
 
const jsonBox = document.querySelector("#json-box");
const dataMessage = document.querySelector("#data-message");
 
document.querySelector("#export-json").addEventListener("click", () => {
  jsonBox.value = JSON.stringify(records, null, 2);
  dataMessage.textContent = `Exported ${records.length} records.`;
});
 
document.querySelector("#import-json").addEventListener("click", () => {
  const result = parseImport(jsonBox.value);
  dataMessage.textContent = result.message;
  if (!result.ok) return;
  records = result.records;
  saveRecords(records);
  render();
});
 
document.querySelector("#reset-sample").addEventListener("click", () => {
  records = [...sampleData];
  saveRecords(records);
  render();
  dataMessage.textContent = "Sample data loaded.";
});
 
document.querySelector("#clear-all").addEventListener("click", () => {
  if (!confirm("Delete all records?")) return;
  records = [];
  saveRecords(records);
  render();
  dataMessage.textContent = "All records deleted.";
});
 
render();