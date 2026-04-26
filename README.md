# Todo API

Simple in-memory Todo API built with Express.

Install

```bash
cd nodejs/todo
npm install
```

Run

```bash
npm start
```

API

GET /api/todos
POST /api/todos { title }
GET /api/todos/:id
PUT /api/todos/:id { title, completed }
DELETE /api/todos/:id

Quick test examples:

```bash
curl -s -X POST -H "Content-Type: application/json" -d '{"title":"Buy milk"}' http://localhost:3000/api/todos | jq
curl -s http://localhost:3000/api/todos | jq
```
