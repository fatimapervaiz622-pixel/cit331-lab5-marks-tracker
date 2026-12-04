// app.js: core logic, state management, and localStorage for Marks Tracker.
const STORAGE_KEY = "cit331_marks_tracker_records_v1";

// DOM Elements
const form = document.querySelector("#record-form");
const formTitle = document.querySelector("#form-title");
const editIdInput = document.querySelector("#edit-id");
const courseInput = document.querySelector("#course");
const typeInput = document.querySelector("#type");
const obtainedInput = document.querySelector("#obtained");
const totalInput = document.querySelector("#total");
const dateInput = document.querySelector("#date");
const formError = document.querySelector("#form-error");
const submitBtn = document.querySelector("#submit-btn");
const cancelEditBtn = document.querySelector("#cancel-edit-btn");

const seedBtn = document.querySelector("#seed-btn");
const clearBtn = document.querySelector("#clear-btn");

const searchInput = document.querySelector("#search-input");
const filterCourseSelect = document.querySelector("#filter-course");
const filterTypeSelect = document.querySelector("#filter-type");
const sortBySelect = document.querySelector("#sort-by");

const recordsTbody = document.querySelector("#records-tbody");
const emptyState = document.querySelector("#empty-state");

const statTotal = document.querySelector("#stat-total");
const statAverage = document.querySelector("#stat-average");
const statHighest = document.querySelector("#stat-highest");
const statFailing = document.querySelector("#stat-failing");

// State
let records = loadRecords();

// ---------- Pure Helper Functions ----------
const calcPercent = (obtained, total) => Math.round((obtained / total) * 100);

function getGrade(pct) {
  if (pct >= 85) return "A";
  if (pct >= 70) return "B";
  if (pct >= 60) return "C";
  if (pct >= 50) return "D";
  return "F";
}

function nextRecordId(list) {
  if (list.length === 0) return 1;
  return Math.max(...list.map((r) => r.id)) + 1;
}

// ---------- localStorage Persistence ----------
function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Seed with sampleData on first visit if available
      const initial = typeof sampleData !== "undefined" ? [...sampleData] : [];
      saveRecords(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Failed to load records from localStorage:", err);
    return [];
  }
}

function saveRecords(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (err) {
    console.error("Failed to save records to localStorage:", err);
  }
}

// ---------- Rendering: Stats, Filters & Table ----------
function renderStats(list) {
  statTotal.textContent = list.length;

  if (list.length === 0) {
    statAverage.textContent = "0%";
    statHighest.textContent = "—";
    statFailing.textContent = "0";
    return;
  }

  const percentages = list.map((r) => calcPercent(r.obtained, r.total));
  const avg = Math.round(percentages.reduce((sum, p) => sum + p, 0) / percentages.length);
  const best = list.reduce((top, r) =>
    calcPercent(r.obtained, r.total) > calcPercent(top.obtained, top.total) ? r : top
  );
  const failingCount = list.filter((r) => calcPercent(r.obtained, r.total) < 50).length;

  statAverage.textContent = `${avg}%`;
  statHighest.textContent = `${best.course} (${calcPercent(best.obtained, best.total)}%)`;
  statFailing.textContent = failingCount;
}

function updateCourseFilterOptions() {
  const currentSelection = filterCourseSelect.value;
  const uniqueCourses = [...new Set(records.map((r) => r.course))].sort();

  filterCourseSelect.innerHTML = `<option value="ALL">All Courses</option>`;
  for (const code of uniqueCourses) {
    const opt = document.createElement("option");
    opt.value = code;
    opt.textContent = code;
    filterCourseSelect.appendChild(opt);
  }

  if (uniqueCourses.includes(currentSelection)) {
    filterCourseSelect.value = currentSelection;
  }
}

function getVisibleRecords() {
  const query = searchInput.value.trim().toLowerCase();
  const courseFilter = filterCourseSelect.value;
  const typeFilter = filterTypeSelect.value;
  const sortMode = sortBySelect.value;

  const filtered = records.filter((r) => {
    const matchesCourse = courseFilter === "ALL" || r.course === courseFilter;
    const matchesType = typeFilter === "ALL" || r.type === typeFilter;
    const matchesQuery =
      query === "" ||
      r.course.toLowerCase().includes(query) ||
      r.type.toLowerCase().includes(query);
    return matchesCourse && matchesType && matchesQuery;
  });

  return [...filtered].sort((a, b) => {
    const pctA = calcPercent(a.obtained, a.total);
    const pctB = calcPercent(b.obtained, b.total);

    switch (sortMode) {
      case "date-asc":
        return a.date.localeCompare(b.date);
      case "pct-desc":
        return pctB - pctA;
      case "pct-asc":
        return pctA - pctB;
      case "course-asc":
        return a.course.localeCompare(b.course);
      case "date-desc":
      default:
        return b.date.localeCompare(a.date);
    }
  });
}

function renderTable() {
  const visible = getVisibleRecords();
  recordsTbody.innerHTML = "";

  if (visible.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  }
  emptyState.classList.add("hidden");

  for (const r of visible) {
    const pct = calcPercent(r.obtained, r.total);
    const grade = getGrade(pct);

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${escapeHtml(r.course)}</strong></td>
      <td>${escapeHtml(r.type)}</td>
      <td>${r.obtained} / ${r.total}</td>
      <td>${pct}%</td>
      <td><span class="badge badge-${grade}">${grade}</span></td>
      <td>${escapeHtml(r.date)}</td>
      <td>
        <div class="action-btns">
          <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${r.id}">Edit</button>
          <button type="button" class="btn btn-danger-outline btn-sm" data-action="delete" data-id="${r.id}">Delete</button>
        </div>
      </td>
    `;
    recordsTbody.appendChild(tr);
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderAll() {
  renderStats(records);
  updateCourseFilterOptions();
  renderTable();
}

// ---------- Form Handling (Add & Edit) ----------
function resetForm() {
  form.reset();
  editIdInput.value = "";
  formTitle.textContent = "Add Assessment Record";
  submitBtn.textContent = "Add Record";
  cancelEditBtn.classList.add("hidden");
  formError.textContent = "";
}

function startEdit(id) {
  const target = records.find((r) => r.id === id);
  if (!target) return;

  editIdInput.value = target.id;
  courseInput.value = target.course;
  typeInput.value = target.type;
  obtainedInput.value = target.obtained;
  totalInput.value = target.total;
  dateInput.value = target.date;

  formTitle.textContent = `Edit Record (${target.course} ${target.type})`;
  submitBtn.textContent = "Save Changes";
  cancelEditBtn.classList.remove("hidden");
  formError.textContent = "";
  courseInput.focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  formError.textContent = "";

  const course = courseInput.value.trim().toUpperCase();
  const type = typeInput.value;
  const obtained = Number(obtainedInput.value);
  const total = Number(totalInput.value);
  const date = dateInput.value;

  if (!course || !type || !date || obtainedInput.value === "" || totalInput.value === "") {
    formError.textContent = "Please fill in all required fields.";
    return;
  }
  if (Number.isNaN(obtained) || Number.isNaN(total) || total <= 0 || obtained < 0) {
    formError.textContent = "Marks must be valid numbers (Total > 0, Obtained >= 0).";
    return;
  }
  if (obtained > total) {
    formError.textContent = "Obtained marks cannot exceed total marks.";
    return;
  }

  const editId = Number(editIdInput.value);

  if (editId) {
    records = records.map((r) =>
      r.id === editId ? { ...r, course, type, obtained, total, date } : r
    );
  } else {
    const newRecord = {
      id: nextRecordId(records),
      course,
      type,
      obtained,
      total,
      date,
    };
    records = [newRecord, ...records];
  }

  saveRecords(records);
  resetForm();
  renderAll();
});

cancelEditBtn.addEventListener("click", resetForm);

// ---------- Table Row Actions (Event Delegation) ----------
recordsTbody.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;

  if (action === "edit") {
    startEdit(id);
  } else if (action === "delete") {
    records = records.filter((r) => r.id !== id);
    if (Number(editIdInput.value) === id) resetForm();
    saveRecords(records);
    renderAll();
  }
});

// ---------- Filter, Search & Sort Listeners ----------
searchInput.addEventListener("input", renderTable);
filterCourseSelect.addEventListener("change", renderTable);
filterTypeSelect.addEventListener("change", renderTable);
sortBySelect.addEventListener("change", renderTable);

// ---------- Seed & Clear Storage Buttons ----------
seedBtn.addEventListener("click", () => {
  if (typeof sampleData === "undefined") return;
  records = [...sampleData];
  saveRecords(records);
  resetForm();
  renderAll();
});

clearBtn.addEventListener("click", () => {
  records = [];
  saveRecords(records);
  resetForm();
  renderAll();
});

// Initial Render
renderAll();