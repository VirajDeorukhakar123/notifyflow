## Day 1 - Database Migrations and Idempotency

- Database migrations version-control schema changes.
- PostgreSQL is our durable source of truth.
- Transactions prevent partially applied migrations.
- Composite unique constraints prevent duplicate messages
  for the same tenant and idempotency key.
- Database constraints protect data integrity.
- Request hashes help detect idempotency key misuse.
- Redis will later provide a faster idempotency lookup.
- Database-level idempotency alone does not guarantee
  exactly-once notification delivery.


## Day 1 - State Machine and Testing

- A finite state machine defines valid states and transitions.
- Database CHECK constraints validate values, not transitions.
- Shared business logic belongs in the core package.
- Object.freeze prevents accidental modification.
- Pure functions are easier to test and maintain.
- Custom errors communicate specific business rule violations.
- TDD follows Red, Green and Refactor.
- Unit tests verify valid and invalid transitions.
- Delivered, bounced and suppressed are terminal states.
- Dead messages can be manually replayed.
- State validation alone does not prevent concurrent updates.
- Atomic database updates will be required for worker safety.

## Day 1 - Completed

- Repository and monorepo setup
- npm workspaces and dependencies
- Docker Compose infrastructure
- PostgreSQL and Redis connections
- Health endpoint and dependency failure testing
- Database migrations
- Database-level idempotency
- Notification state machine
- Unit testing
