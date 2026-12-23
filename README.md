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

### Pipeline CI/CD (GitHub Actions)

Le workflow `.github/workflows/ci-cd.yml` se déclenche sur `push` / `pull_request` vers `main`, sur les tags `v*` ou manuellement (`workflow_dispatch`). Il s'exécute en deux étapes :

1. **Tests, Lint & Build** (`backend` et `frontend` en parallèle)
   - Installation des dépendances (`npm ci`) et lint (`npm run lint`)
   - Build de production du frontend (`npm run build`)
   - Smoke test HTTP du backend (`GET /api/todos`)

2. **Build Docker, Scan & Push ECR**
   - Lint des `Dockerfile` avec **Hadolint**
   - Build des images `linux/amd64` avec **Docker Buildx**
   - Analyse de vulnérabilités avec **Trivy** (export du rapport SARIF vers GitHub Security / artefacts, et échec bloquant sur les vulnérabilités `CRITICAL`)
   - Push des images vérifiées vers **Amazon ECR** (uniquement hors pull request)

3. **Déploiement sur Amazon ECS (Fargate)** (`main` uniquement, hors pull request)
   - Enregistrement d'une nouvelle révision de task definition (`.aws/task-definition-*.json`) pointant vers l'image taguée `sha-<commit>`
   - Vérification des secrets requis (`TG_FRONTEND_ARN`, `TG_BACKEND_ARN`, `SUBNETS`, `SECURITY_GROUPS`)
   - Création automatique du service ECS s'il n'existe pas (avec circuit breaker et rollback activés), ou mise à jour s'il est déjà actif
   - Attente de la stabilité des services (`aws ecs wait services-stable`)

4. **Auto Scaling ECS**
   - Configuration d'**Application Auto Scaling** sur les services ECS (`frontend` et `backend`)
   - Ajustement automatique du nombre de tâches (entre un minimum et un maximum définis) en fonction de la charge (ex. nbre de requettes) pour absorber les pics de trafic tout en maîtrisant les coûts