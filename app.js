require('dotenv').config(); // Load .env variables
const { parse } = require('dotenv');
const logger = require('./middlewares/logger');
const validationTodoPatch = require('./middlewares/validatorTodoPatch');
const validateTodo = require('./middlewares/validator');
const cors = require('cors');
const errorhandler = require('./middlewares/errorHandler');
const express = require('express');
const app = express();


app.use(express.json()); // Parse JSON bodies
app.use(cors()); // Enable CORS for all routes
app.use(logger); // Use logger middleware

let todos = [
  { id: 1, task: 'Learn Node.js', completed: false },
  { id: 2, task: 'Build CRUD API', completed: false },
];

// GET All – Read
app.get('/todos', (req, res) => {
  res.status(200).json(todos); // Send array as JSON
});

// Bonus: GET ACTIVE Todos
app.get('/todos/active', (req, res) => {
  const active = todos.filter((t) => !t.completed);
  res.status(200).json(active);
});

//GET single Todo by ID
app.get('/todos/:id', (req, res,next) => {
   try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw new Error('Invalid ID');
    }
    const todo = todos.find(t => t.id === id);

    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    res.status(200).json(todo);

  } catch (err) {
    next(err);
  }
});

  
// POST New – Create
app.post('/todos',validateTodo, (req, res,next) => {
   try {
    const newTodo = {
      id: Date.now(),
      task: req.body.task,
      completed: false
    };

    todos.push(newTodo);

    res.status(201).json(newTodo);

  } catch (err) {
    next(err);
  }
});

  
// PATCH Update – Partial
app.patch('/todos/:id',validationTodoPatch, (req, res,next) => {
  try {
    const todo = todos.find((t) => t.id === parseInt(req.params.id)); // Array.find()
    if (!todo) return res.status(404).json({ message: 'Todo not found' });
    Object.assign(todo, req.body); // Merge: e.g., {completed: true}
    res.status(200).json(todo);
  } catch (err) {
    next(err);
  }
});

// DELETE Remove
app.delete('/todos/:id', (req, res,next) => {
  try {
    const id = parseInt(req.params.id);
    const initialLength = todos.length;
    todos = todos.filter((t) => t.id !== id); // Array.filter() – non-destructive
    if (todos.length === initialLength)
      return res.status(404).json({ error: 'Not found' });
    res.status(204).send(); // Silent success
  } catch (err) {
    next(err);
  }
});

app.get('/todos/completed', (req, res,next) => {
 try {
    const completed = todos.filter((t) => t.completed);
    res.json(completed); // Custom Read!
  } catch (err) {
    next(err);
  }
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
app.use(errorhandler);
