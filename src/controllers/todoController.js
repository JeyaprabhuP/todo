const model = require('../models/todoModel');

function list(req, res) {
  res.json(model.getAll());
}

function create(req, res) {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });
  const todo = model.create({ title });
  res.status(201).json(todo);
}

function get(req, res) {
  const todo = model.findById(req.params.id);
  if (!todo) return res.status(404).json({ error: 'not found' });
  res.json(todo);
}

function update(req, res) {
  const payload = req.body;
  const todo = model.update(req.params.id, payload);
  if (!todo) return res.status(404).json({ error: 'not found' });
  res.json(todo);
}

function remove(req, res) {
  const ok = model.remove(req.params.id);
  if (!ok) return res.status(404).json({ error: 'not found' });
  res.status(204).end();
}

module.exports = { list, create, get, update, remove };
