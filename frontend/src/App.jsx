import React from "react";
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "/api/todos";

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTodos() {
      try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error("Erreur de chargement");
        const data = await res.json();
        setTodos(data);
      } catch {
        setError("Impossible de contacter le serveur Node.");
      } finally {
        setLoading(false);
      }
    }
    loadTodos();
  }, []);

  async function handleAddTodo(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    setError("");
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed })
      });
      if (!res.ok) throw new Error("Ajout refusé");
      const created = await res.json();
      setTodos((prev) => [created, ...prev]);
      setTitle("");
    } catch {
      setError("Erreur lors de l'ajout de la tâche.");
    }
  }

  async function handleToggleTodo(todo) {
    const nextCompleted = !todo.completed;

    // Mise à jour optimiste pour un mode barré instantané
    setTodos((prev) =>
      prev.map((item) =>
        item.id === todo.id ? { ...item, completed: nextCompleted } : item
      )
    );

    try {
      const res = await fetch(`${API_URL}/${todo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: nextCompleted })
      });
      if (!res.ok) throw new Error("Mise à jour échouée");
    } catch {
      // Retour arrière en cas d'erreur réseau
      setTodos((prev) =>
        prev.map((item) =>
          item.id === todo.id ? { ...item, completed: todo.completed } : item
        )
      );
      setError("Impossible de mettre à jour la tâche.");
    }
  }

  async function handleDeleteTodo(id) {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Suppression échouée");
      setTodos((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setError("Erreur lors de la suppression.");
    }
  }

  return (
    <main className="page">
      <section className="card">
        <h1>To-Do List Ali</h1>
        <p>Application déployée automatiquement sur AWS ECS via GitHub Actions.</p>
        <form onSubmit={handleAddTodo} className="add-form">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nouvelle tâche..."
            aria-label="Nouvelle tâche"
          />
          <button type="submit">Ajouter</button>
        </form>

        {error && <p className="error">{error}</p>}

        {loading ? (
          <p className="empty">Chargement...</p>
        ) : todos.length === 0 ? (
          <p className="empty">Aucune tâche pour le moment.</p>
        ) : (
          <ul className="todo-list">
            {todos.map((todo) => (
              <li key={todo.id} className="todo-item">
                <label className="todo-label">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => handleToggleTodo(todo)}
                  />
                  <span className={todo.completed ? "todo-text completed" : "todo-text"}>
                    {todo.title}
                  </span>
                </label>
                <button
                  type="button"
                  className="delete-btn"
                  onClick={() => handleDeleteTodo(todo.id)}
                  aria-label={`Supprimer ${todo.title}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}