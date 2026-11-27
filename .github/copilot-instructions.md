# Project Instructions

## Architecture

- Follow the existing project architecture and directory structure.
- Avoid introducing new architectural patterns without discussing them first.
- Reuse existing hooks, services, components and utilities.
- Keep frontend, REST API, database and deployment responsibilities separate.

## Backend

- Use Python with FastAPI and SQLAlchemy.
- Follow existing Pydantic schema conventions.
- Keep database operations consistent with existing repository patterns.
- Use asynchronous endpoints where appropriate.
- Follow existing error handling conventions.

## Frontend

- Use React with TypeScript.
- Use TanStack Query for server state.
- Use shadcn/ui components and Tailwind CSS.
- Follow existing feature-based folder organisation.
- Avoid unnecessary useEffect and duplicated state.

## Development Rules

- Do not modify unrelated files.
- Do not introduce new dependencies without discussing them.
- Do not refactor working code unless required.
- Preserve existing public API contracts unless explicitly asked otherwise.
- Prefer small, focused changes.

## Testing

- Add or update tests for behavioural changes.
- Run relevant tests after implementation.
- Report any tests that could not be executed.
- Never claim a test passed without actually running it.

## Working Style

- For significant changes, explain the proposed approach before implementation.
- Identify potential side effects before making changes.
- Prefer suggestions and explanations over automatic modifications when asked for advice.
- Summarise all modified files and explain why they changed.
