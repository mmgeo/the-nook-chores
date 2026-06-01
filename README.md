# AI-Augmented Infrastructure Incident Analyzer

This repository has been repurposed to build an AI-powered incident analyzer that ingests mock logs, sends them to Claude for root cause analysis, and displays remediation guidance in a React dashboard.

## Architecture

```mermaid
flowchart LR
  subgraph Frontend
    A[React Dashboard] -->|POST /api/log_entries| Backend
    A -->|POST /api/incident_analyses| Backend
  end

  subgraph Backend
    Backend[Rails API] -->|writes| B[(Postgres / SQLite)]
    Backend -->|calls| C[Claude AI Platform]
  end

  subgraph Deployment
    D[Kubernetes Cluster]
    D --> Backend
    D --> Frontend
  end
```

## Key components

- `backend/` — Rails API service for log ingestion and analysis orchestration
- `frontend/` — React + Vite dashboard for submitting logs and viewing incident reports
- `backend/.github/workflows/ci.yml` — GitHub Actions CI pipeline
- `k8s/` — Kubernetes deployment manifests for frontend and backend

## Getting started

### Local backend

1. Install Ruby dependencies:
   ```powershell
   cd backend
   bundle install
   ```
2. Run database migrations:
   ```powershell
   bundle exec rails db:migrate
   ```
3. Start the API server:
   ```powershell
   bundle exec rails server -p 3001
   ```

### Local frontend

1. Install frontend dependencies:
   ```powershell
   cd frontend
   npm ci
   ```
2. Run the app:
   ```powershell
   npm run dev
   ```

### Configuration

Set the Claude API key in your environment:

```powershell
$env:CLAUDE_API_KEY = "your_claude_api_key"
```

Optional environment variables:

- `CLAUDE_API_URL` — Claude endpoint URL (defaults to `https://api.anthropic.com/v1/complete`)
- `CLAUDE_MODEL` — Claude model name (defaults to `claude-3.5`)

### Kubernetes secret

Create the Claude API secret before deploying to Kubernetes:

```powershell
kubectl apply -f k8s/claude-secret.yaml
```

## Docker

### Backend

```powershell
cd backend
docker build -t incident-analyzer-backend .
```

### Frontend

```powershell
cd frontend
docker build -t incident-analyzer-frontend .
```

### Local end-to-end with Docker Compose

Use Docker Compose to build and run both services locally:

```powershell
$env:CLAUDE_API_KEY = "your_claude_api_key"
docker compose up --build
```

- Backend available at `http://localhost:3001`
- Frontend available at `http://localhost:8080`

This Compose setup uses the Rails backend, SQLite storage, and the NGINX-served React frontend.

## Kubernetes

Apply the manifests from the `k8s/` folder:

```powershell
kubectl apply -f k8s/
```

## CI/CD

The repository uses GitHub Actions to run:

- Ruby security scans with Brakeman
- gem vulnerability checks with bundler-audit
- RuboCop linting
- Rails test suite
- Frontend dependency install and Vite production build

### Jenkins

A `Jenkinsfile` is included for Jenkins pipeline execution. It installs Ruby and Node dependencies, runs backend checks and tests, builds the frontend, and can use a Jenkins credential named `claude-api-key`.

### GitLab CI

A sample `.gitlab-ci.yml` is also included for GitLab-based CI/CD, demonstrating equivalent backend lint/test and frontend build stages, plus a deploy stage that applies the Kubernetes manifests.

### Kubernetes deployment in CI

Both pipeline examples include a deployment step that runs `kubectl apply -f k8s/` against a configured cluster. For Jenkins, make sure the agent has `kubectl` configured and cluster credentials available. For GitLab, provide `KUBE_CONFIG_DATA` as a base64-encoded kubeconfig secret in project CI variables.

## Notes

This project is built as an infrastructure incident analysis pipeline, focusing on backend services, AI integration, and deployment automation rather than a polished UI.
