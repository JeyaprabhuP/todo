const express = require('express');
const router = express.Router();
const controller = require('../controllers/todoController');

router.get('/todos', controller.list);
router.post('/todos', controller.create);
router.get('/todos/:id', controller.get);
router.put('/todos/:id', controller.update);
router.delete('/todos/:id', controller.remove);

module.exports = router;
