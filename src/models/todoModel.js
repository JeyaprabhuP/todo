let todos = [];
let nextId = 1;

function getAll() {
  return todos;
}

function create({title, completed = false}) {
  const todo = { id: String(nextId++), title, completed };
  todos.push(todo);
  return todo;
}

function findById(id) {
  return todos.find(t => t.id === String(id));
}

function update(id, {title, completed}) {
  const todo = findById(id);
  if (!todo) return null;
  if (title !== undefined) todo.title = title;
  if (completed !== undefined) todo.completed = completed;
  return todo;
}

function remove(id) {
  const idx = todos.findIndex(t => t.id === String(id));
  if (idx === -1) return false;
  todos.splice(idx, 1);
  return true;
}

module.exports = { getAll, create, findById, update, remove };
