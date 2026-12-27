# Brew & Bean

A warm, responsive café website built with React and Vite. Its Docker Compose setup runs four services: the React site served by Nginx, an Express API, MongoDB, and a background order worker.

## Run with Docker Compose

Start Docker Desktop, then run:

```powershell
Copy-Item .env.example .env
docker compose up --build -d
```

Open [http://localhost:8081](http://localhost:8081). Check API and database health at [http://localhost:8081/api/health](http://localhost:8081/api/health).

See service status and logs:

```powershell
docker compose ps
docker compose logs -f
```

Stop the services and keep MongoDB data:

```powershell
docker compose down
```

## Check the frontend

```powershell
npm ci
npm run dev
```

## Services

- `web`: builds the React site and serves it through Nginx on port 8081.
- `api`: serves the menu and records pickup orders and table bookings in MongoDB.
- `order-worker`: processes pending pickup orders in the background.
- `db`: stores orders and bookings in MongoDB 7 using the `mongo_data` volume.

## GitHub Actions

- `.github/workflows/ci.yml` runs frontend lint and build checks.
- `.github/workflows/compose.yml` builds and smoke-checks the four Docker Compose services.
- `.github/workflows/kubernetes.yml` validates the Kubernetes manifests and builds the web and API/worker images.

The workflows run on pushes to `main` and pull requests targeting `main`.

See [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md) for Git and GitHub commands. See [KUBERNETES_ASSIGNMENT.md](./KUBERNETES_ASSIGNMENT.md) for Minikube deployment steps.
