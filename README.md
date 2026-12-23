# Todo App — POC CI/CD

Application de gestion de tâches (Todo) composée d'un **frontend** et d'un **backend** Node.js/Express.

## Structure du projet

├── backend/            # API REST Node.js (ESM) & Express
├── frontend/           # Interface utilisateur
└── README.md

## Todo Backend

API REST Node.js (ESM) & Express avec vérification de la qualité du code via ESLint.

- **API** : CRUD en mémoire sur `/api/todos` (`GET`, `POST`, `PATCH`, `DELETE`)
- **Lint** : ESLint configuré

### Commandes
```bash
npm install      # Installer les dépendances
npm start        # Démarrer l'API (http://localhost:3001)
npm run lint     # Vérifier le code

### Frontend

Interface **To-Do List** développée avec **React / Vite**, servie via **Nginx** (port `8080`). Un reverse proxy Nginx redirige les appels `/api/` vers le backend Express (`http://localhost:3001`), ce qui permet au frontend de communiquer avec l'API sans problème de CORS.

```bash
cd frontend
npm install
npm run dev      # Démarrer en local (http://localhost:5173)
npm run lint     # Vérifier le code
npm run build    # Compiler pour la production