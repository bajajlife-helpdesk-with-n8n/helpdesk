# HelpDesk — Enterprise Ticketing System

A production-ready help-desk ticketing application with n8n workflow automation.

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Angular    │────▶│   Express   │────▶│ PostgreSQL  │
│  Frontend    │     │   Backend   │     │  Database   │
│  (Nginx)     │     │   (REST)    │     │             │
└─────────────┘     └──────┬──────┘     └─────────────┘
                           │
                    webhooks│callbacks
                           ▼
                    ┌─────────────┐
                    │     n8n     │
                    │  Workflows  │
                    │   Engine    │
                    └─────────────┘
```

## Quick Start

### Prerequisites
- Docker & Docker Compose installed

### Deploy

```bash
# Clone and navigate
cd helpdesk

# Copy environment template
cp .env.example .env
# Edit .env with your secrets

# Start all services
docker-compose up -d

# Access the application
# Frontend:  http://localhost
# Backend:   http://localhost:3000
# n8n:       http://localhost:5678
```

### Default Credentials

| Service  | Email/User           | Password   |
|----------|---------------------|------------|
| App      | admin@helpdesk.com  | Admin@123  |
| n8n      | admin               | admin      |

## Setup n8n Workflows

1. Open n8n at `http://localhost:5678`
2. Import each workflow JSON from `n8n/workflows/`:
   - `ticket-lifecycle.json` — Status transitions engine
   - `auto-assignment.json` — Category-based auto-assign
   - `sla-escalation.json` — Hourly SLA breach monitor 
   - `email-notifications.json` — Notification dispatcher
3. Activate all workflows
4. Configure SMTP credentials for email notifications

## Development

### Backend
```bash
cd backend
npm install
npm run dev        # Starts on port 3000
```

### Frontend
```bash
cd frontend
npm install
npm run dev        # Starts on port 4200 with API proxy
```

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | Angular 19, Angular Material, SCSS  |
| Backend    | Node.js, Express, Knex.js          |
| Database   | PostgreSQL 16                       |
| Workflows  | n8n (self-hosted)                   |
| Auth       | JWT + RBAC                          |
| Deploy     | Docker Compose                      |

## Roles

- **Admin** — Full system access, user management, configuration
- **Supervisor** — Oversight, assignment rules, SLA monitoring
- **Agent** — Handle assigned tickets, status transitions
- **Requester** — Create and track own tickets

## Ticket Status Flow

```
Create → [To Do] → [In Progress] → [Resolved] → [Done]
                  ↓                ↓              ↑
              [Escalated] ←──────┘     [Reopen] ──┘
```

## Project Structure

```
helpdesk/
├── backend/               # Node.js Express API
│   ├── src/
│   │   ├── config/        # App config, DB, logger
│   │   ├── controllers/   # Route handlers
│   │   ├── middleware/     # Auth, RBAC, rate limit, audit
│   │   ├── repositories/  # Data access layer
│   │   ├── routes/        # API route definitions
│   │   └── services/      # Business logic
│   └── Dockerfile
├── frontend/              # Angular application
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/      # Models, services, guards
│   │   │   ├── features/  # Auth, dashboard, tickets, admin
│   │   │   └── layout/    # App shell
│   │   └── styles.scss    # Global styles
│   └── Dockerfile
├── database/              # PostgreSQL scripts
│   ├── init.sql           # Schema
│   └── seed.sql           # Default data
├── n8n/workflows/         # Importable workflow JSONs
├── docker-compose.yml
└── .env.example
```
