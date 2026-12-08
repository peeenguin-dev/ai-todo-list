const STORAGE_KEY = "todo-app.items";

/** @typedef {{ id: string, title: string, done: boolean, createdAt: number }} Todo */

/** @returns {Todo[]} */
function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isTodo) : [];
  } catch {
    return [];
  }
}

/** @param {unknown} value */
function isTodo(value) {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (/** @type {Todo} */ (value).id) === "string" &&
    typeof (/** @type {Todo} */ (value).title) === "string" &&
    typeof (/** @type {Todo} */ (value).done) === "boolean"
  );
}

/** @param {Todo[]} todos */
function saveTodos(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

/** @returns {Todo} */
function createTodo(title) {
  return {
    id: crypto.randomUUID(),
    title,
    done: false,
    createdAt: Date.now(),
  };
}

/** @type {Todo[]} */
let todos = loadTodos();

const form = /** @type {HTMLFormElement} */ (document.getElementById("todo-form"));
const input = /** @type {HTMLInputElement} */ (document.getElementById("todo-input"));
const list = /** @type {HTMLUListElement} */ (document.getElementById("todo-list"));
const counter = /** @type {HTMLElement} */ (document.getElementById("counter"));
const clearDone = /** @type {HTMLButtonElement} */ (document.getElementById("clear-done"));

function render() {
  list.replaceChildren();

  if (todos.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "Список порожній — додай перше завдання.";
    list.append(empty);
  }

  for (const todo of todos) {
    const item = document.createElement("li");
    item.className = "todo-item" + (todo.done ? " todo-item_done" : "");
    item.dataset.id = todo.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.done;
    checkbox.setAttribute("aria-label", "Виконано");
    checkbox.addEventListener("change", () => toggleTodo(todo.id));

    const label = document.createElement("span");
    label.className = "todo-item__label";
    label.textContent = todo.title;
    label.addEventListener("click", () => toggleTodo(todo.id));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "todo-item__remove";
    remove.setAttribute("aria-label", "Видалити завдання");
    remove.textContent = "×";
    remove.addEventListener("click", () => removeTodo(todo.id));

    item.append(checkbox, label, remove);
    list.append(item);
  }

  const doneCount = todos.filter((todo) => todo.done).length;
  counter.textContent = `${doneCount} з ${todos.length} виконано`;
}

/** @param {string} id */
function toggleTodo(id) {
  todos = todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo));
  persist();
}

/** @param {string} id */
function removeTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  persist();
}

function persist() {
  saveTodos(todos);
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) {
    return;
  }
  todos = [createTodo(title), ...todos];
  input.value = "";
  input.focus();
  persist();
});

clearDone.addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.done);
  persist();
});

render();
