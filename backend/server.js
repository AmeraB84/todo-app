import express from "express";
import cors from "cors";
import crypto from "node:crypto";

const app = express();
const PORT = 3001;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// Stockage en mémoire (aucune base de données)
let todos = [
  { id: crypto.randomUUID(), title: "Découvrir l'API Express", completed: false },
  { id: crypto.randomUUID(), title: "Tester le mode barré", completed: true }
];

// Récupérer toutes les tâches
app.get("/api/todos", (req, res) => {
  res.json(todos);
});

// Ajouter une tâche
app.post("/api/todos", (req, res) => {
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  if (!title) {
    return res.status(400).json({ error: "Le titre de la tâche est requis." });
  }

  const newTodo = {
    id: crypto.randomUUID(),
    title,
    completed: false
  };

  todos.unshift(newTodo);
  res.status(201).json(newTodo);
});

// Cocher / décocher une tâche
app.patch("/api/todos/:id", (req, res) => {
  const todo = todos.find((item) => item.id === req.params.id);
  if (!todo) {
    return res.status(404).json({ error: "Tâche introuvable." });
  }

  if (typeof req.body?.completed === "boolean") {
    todo.completed = req.body.completed;
  }
  if (typeof req.body?.title === "string" && req.body.title.trim()) {
    todo.title = req.body.title.trim();
  }

  res.json(todo);
});

// Supprimer une tâche
app.delete("/api/todos/:id", (req, res) => {
  const initialLength = todos.length;
  todos = todos.filter((item) => item.id !== req.params.id);

  if (todos.length === initialLength) {
    return res.status(404).json({ error: "Tâche introuvable." });
  }

  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Backend démarré sur http://localhost:${PORT}`);
});
