
# NotifyFlow

A reliable, multi-tenant notification delivery service
built using Node.js, Express, PostgreSQL and Redis.

## Problem Statement

Applications need a reliable way to send notifications
without duplicate requests, lost messages or uncontrolled
retries during provider failures.

NotifyFlow aims to solve these problems through asynchronous
processing, durable storage, idempotency, retry mechanisms
and delivery lifecycle management.

## Tech Stack

- JavaScript (ES Modules)
- Node.js
- Express.js
- PostgreSQL
- Redis
- BullMQ (planned)
- Docker and Docker Compose
- npm Workspaces
- Node.js Test Runner

## Current Features

- Monorepo architecture with npm workspaces
- PostgreSQL and Redis infrastructure using Docker
- Dependency-aware health endpoint
- PostgreSQL connection pooling
- Automated database migrations
- Multi-tenant database schema
- Database-level idempotency
- Notification lifecycle state machine
- Automated unit tests

## Planned Features

- API key authentication
- Notification REST APIs
- Redis-backed job queues
- Background notification workers
- Exponential backoff and retries
- Dead-letter queue and replay
- Rate limiting
- Provider adapters
- Delivery monitoring dashboard

## Getting Started

### Prerequisites

- Node.js 22 or later
- npm
- Docker Desktop
- Git

### Setup

1. Clone the repository.
2. Run npm install.
3. Copy .env.example to .env.
4. Run docker compose up -d.
5. Run npm run migrate.
6. Run npm run dev.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Service information |
| GET | /health | Dependency health status |

## Testing

Run npm test to execute the unit tests.

## Project Status

Under active development.
