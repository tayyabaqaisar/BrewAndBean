# Git, GitHub, and GitHub Actions Assignment

## Project

**Brew & Bean** is a React and Vite café website. This assignment demonstrates local Git version control, publishing changes to GitHub, and automatically checking the project with GitHub Actions.

## 1. Check the tools

Run these in the VS Code PowerShell terminal:

```powershell
git --version
gh --version
node --version
npm --version
```

`gh` is the optional GitHub CLI. Install GitHub CLI if it is not available and you want to use the `gh` commands below.

Set the author name and email Git records on commits (use your own details):

```powershell
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global --list
```

## 2. Clone the project

For a fresh copy on another computer:

```powershell
git clone https://github.com/tayyabaqaisar/BrewAndBean.git
cd BrewAndBean
```

If you already have the project, go to its folder instead:

```powershell
cd C:\Users\Hanan\Desktop\BrewAndBean
```

Check the repository and its remote:

```powershell
git status
git branch --show-current
git remote -v
```

## 3. Track and commit work

After editing project files:

```powershell
git status
git diff
git add .
git status
git commit -m "Describe the change"
git log --oneline -5
```

`git add` stages selected changes. `git add .` stages all changed files under the current folder. `git commit` saves a snapshot in local Git history.

To stage one file instead of every change, use for example:

```powershell
git add src/App.jsx
```

## 4. Push and pull with GitHub

Send the current `main` branch commits to the configured GitHub remote:

```powershell
git push origin main
```

Get and integrate newer commits from GitHub:

```powershell
git pull origin main
```

See the remote URL and local changes:

```powershell
git remote -v
git status
git diff
```

To use a feature branch for future changes:

```powershell
git switch -c feature/my-change
# edit files, then stage and commit
git add .
git commit -m "Describe the change"
git push -u origin feature/my-change
```

A push to the repository requires GitHub write access. If you do not have it, fork the repository on GitHub, set your fork as `origin`, and push to that fork.

## 5. GitHub CLI commands (optional)

Authenticate the GitHub CLI and inspect the repository:

```powershell
gh auth login
gh auth status
gh repo view tayyabaqaisar/BrewAndBean
```

Inspect and follow GitHub Actions runs:

```powershell
gh workflow list
gh run list
gh run watch
gh run view --log
```

## 6. GitHub Actions workflow

The workflow file is `.github/workflows/ci.yml`. GitHub Actions starts it when a commit is pushed to `main` or a pull request targets `main`. Its `validate` job runs on an Ubuntu runner and:

1. Checks out the repository.
2. Sets up Node.js 22 and npm dependency caching.
3. Installs exact dependency versions with `npm ci` using `package-lock.json`.
4. Runs `npm run lint` to check JavaScript style and common errors.
5. Runs `npm run build` to confirm Vite can create the production site.

To demonstrate the workflow, commit and push a project change. Open the repository on GitHub, select **Actions**, and open the newest **BrewAndBean CI** run. Show the green check and the successful lint and build steps. From a terminal, you can also use:

```powershell
gh run list
gh run watch
```

A green run means both project checks completed successfully. If a run fails, open it in **Actions**, read the failed step, fix the project, commit, and push again.

## Submission evidence

Include screenshots or a live demonstration of:

- `git status`, a commit in `git log --oneline`, and the configured remote from `git remote -v`.
- The commit visible on the GitHub repository page.
- The successful **BrewAndBean CI** run and its lint/build steps on the GitHub **Actions** tab.

## Docker Compose and the three services

Build and start the full project, including MongoDB:

```powershell
Copy-Item .env.example .env
docker compose up --build
```

In another terminal, inspect service status and logs:

```powershell
docker compose ps
docker compose logs -f
```

Open `http://localhost:8081`, add a drink and submit a pickup order, or send a table request. Those forms call the API, and the API stores the submitted records in MongoDB. The API status is available at `http://localhost:8081/api/health`.

Stop the project and keep the database volume:

```powershell
docker compose down
```

## Docker Compose Actions pipeline

The `.github/workflows/compose.yml` workflow runs on pushes to `main` and pull requests targeting `main`. It validates `docker-compose.yml`, builds the web and API images, starts the web, API, and database services, then checks the website, menu API, and database-backed API health endpoint. The workflow shuts down the temporary services when it finishes.

After pushing a change or opening a pull request, check the **Actions** tab on GitHub. A green **BrewAndBean Compose CI** run shows the three-container build and smoke checks passed.



## Kubernetes assignment

Kubernetes deployment manifests and Minikube instructions are in KUBERNETES_ASSIGNMENT.md. The Kubernetes GitHub Actions workflow is .github/workflows/kubernetes.yml. It validates the Kustomize output and builds the web and API/worker images.



