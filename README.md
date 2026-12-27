# Brew & Bean

A warm, responsive café website built with React and Vite. The project runs as three Docker Compose services: an Nginx web container, an Express API container, and a MongoDB database container. Menu data comes from the API; pickup orders and table requests are stored in MongoDB.

## Run the full project with Docker Compose

Install and start Docker Desktop, then from this folder run:

```powershell
Copy-Item .env.example .env
 docker compose up --build
```

Open [http://localhost:8081](http://localhost:8081). The API health endpoint is [http://localhost:8081/api/health](http://localhost:8081/api/health).

Stop the services with `Ctrl+C`, then in another terminal run:

```powershell
docker compose down
```

MongoDB data is kept in the `mongo_data` Docker volume. To remove containers but preserve database data, use `docker compose down`. To remove the saved database volume too, run `docker compose down --volumes`.

## Run the frontend without Docker

```powershell
npm ci
npm run dev
```

The pickup and booking API is available through the Docker Compose Nginx proxy at port 8081.

## Check the project

```powershell
npm run lint
npm run build
```

## Docker Compose services

- `web`: builds the React site and serves it with Nginx on port 8081.
- `api`: serves the menu, validates orders and booking requests, and writes them to MongoDB.
- `db`: stores pickup orders and table bookings in MongoDB 7 with a persistent volume.

## GitHub Actions

`.github/workflows/ci.yml` checks frontend lint and production build. `.github/workflows/compose.yml` validates the Compose configuration, builds all images, starts all three containers, and checks the API and website. Both workflows run for pushes to `main` and pull requests targeting `main`.

See [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md) for Git/GitHub commands and assignment evidence.



