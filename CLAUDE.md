# Project Commands

## Dependencies
```bash
pnpm add --filter <package-name> <dependency>
pnpm add --filter backend drizzle-orm@0.44.7
```

## Development
```bash
moon run backend:dev
moon run backend:typecheck
moon run api-client:typecheck
moon run :lint-fix      # Run linter with auto-fix on all projects
moon run :typecheck     # Run typecheck on all projects
moon sync hooks         # Install git hooks (pre-commit)
```

## Database Migrations
```bash
moon run database:generate  # Generate migration from schema changes
moon run database:migrate   # Apply migrations to database
moon run database:studio    # Open Drizzle Studio
```

# Architecture

## Layer Structure
When developing new features, implement across all layers:

1. **API Contracts** (`packages/api-contracts/src/contracts/`)
   - Define schemas with `Schema` suffix
   - Export types without suffix
   - Example: `packages/api-contracts/src/contracts/user.contract.ts`

2. **Database** (`packages/database/src/schema/`)
   - Define Drizzle schemas
   - Example: `packages/database/src/schema/auth.ts`

3. **Backend** (`apps/backend/src/modules/`)
   - Controller: route definitions, schema validation
   - Service: business logic, database operations
   - Example: `apps/backend/src/modules/users/`

4. **API Client** (`packages/api-client/src/client/`)
   - Typed HTTP client methods
   - Example: `packages/api-client/src/client/users.ts`

## CRITICAL: Read Before Editing
ALWAYS read the actual file before editing:
- `packages/api-contracts/src/contracts/*.contract.ts`
- `packages/api-client/src/client/*.ts`
- `packages/database/src/schema/*.ts`

DO NOT guess file contents or structure.

# Development Process

## Creating New Feature
Follow `users` module as reference:

1. Define contracts in `packages/api-contracts/src/contracts/*.contract.ts`
2. Define database schema in `packages/database/src/schema/*.ts`
3. Create backend module:
   - `apps/backend/src/modules/<feature>/<feature>.service.ts`
   - `apps/backend/src/modules/<feature>/<feature>.controller.ts`
   - `apps/backend/src/modules/<feature>/index.ts`
4. Create API client in `packages/api-client/src/client/<feature>.ts`

## Naming Conventions
- Schemas: `UserSchema`, `CreateUserSchema`, `UpdateUserSchema`
- Types: `User`, `CreateUser`, `UpdateUser`
- DTOs: Use `type` keyword, not interface
- Services: Class with methods, inject `FastifyInstance`
- Controllers: Export async function, use TypeBox schemas for validation

## Example References
- Contracts: `packages/api-contracts/src/contracts/user.contract.ts`
- Service: `apps/backend/src/modules/users/users.service.ts`
- Controller: `apps/backend/src/modules/users/users.controller.ts`
- API Client: `packages/api-client/src/client/users.ts`

# Tech Stack

- Monorepo: Moon (bazel-remote cache enabled)
- Backend: Fastify, TypeBox validation, Better Auth
- Database: PostgreSQL, Drizzle ORM, Supabase
- Types: TypeScript strict mode
- API: REST with OpenAPI/Swagger docs

# Cache
Moon uses bazel-remote for distributed caching. Builds are cached automatically.

# Git Hooks
Pre-commit hook automatically runs:
1. `moon run :lint-fix` - Lint and auto-fix all projects
2. `git add .` - Stage fixed files
3. `moon run :typecheck` - Verify types across all projects

To install hooks: `moon sync hooks`
