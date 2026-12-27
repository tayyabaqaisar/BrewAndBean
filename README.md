# Brew & Bean

A warm, responsive coffee shop website built with React and Vite. It includes a café landing page, featured drinks, a full menu, a pickup cart, a table request form, and FAQs.

## Run locally

```powershell
npm ci
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Check the project

```powershell
npm run lint
npm run build
```

## Git, GitHub, and GitHub Actions assignment

See [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md) for the commands, workflow explanation, and steps to show the assignment running on GitHub.

The workflow in `.github/workflows/ci.yml` runs on pushes and pull requests targeting `main`. It installs the locked npm dependencies, runs ESLint, and builds the production site.

