# Caddy Console

Caddy Console is a fullstack management UI for Caddy, Proxmox inventory discovery, log streaming, and assistant chat powered by Open WebUI. The project is split into a Go backend and a React-Admin frontend with shared OpenAPI definitions.

## Project Structure

```
/openapi.yaml
/backend
/frontend
```

## Requirements

- Go 1.21+
- Bun 1.1+

## Backend Setup

```bash
cd backend
go mod download
```

### Run the backend

```bash
cd backend
go run ./cmd/console
```

The backend listens on `http://localhost:8080` and serves the API under `/api`.

### Regenerate Go server types

```bash
cd backend
go generate ./internal/api
```

## Frontend Setup

```bash
cd frontend
bun install
```

### Run the frontend

```bash
cd frontend
bun run dev
```

The frontend will proxy API requests to `http://localhost:8080`.

### Build for production

```bash
cd frontend
bun run build
```

### Serve production assets

```bash
cd frontend
bun run serve
```

### Regenerate the TypeScript API client

```bash
cd frontend
bun run generate:api
```

## OpenAPI

The shared OpenAPI schema is in `openapi.yaml`. Both the Go server stubs and the TypeScript client are generated from this file.

## Environment Variables

- `FRONTEND_DIR` (backend): path to the built frontend assets (defaults to `../frontend/dist`).
- `OPEN_WEBUI_URL` (backend): URL for Open WebUI chat forwarding.
