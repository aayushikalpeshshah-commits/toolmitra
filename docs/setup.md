# ToolMitra Startup Instructions

Welcome to the ToolMitra project! The application is containerized utilizing Docker & Docker Compose to ensure consistency.

## Prerequisites
Ensure your local machine satisfies the steps described in the original `implementation_plan.md` artifact, mainly:
- Docker Desktop with WSL2 (Windows) enabled.
- Git & VS Code.

## Quickstart (Docker First)

1. **Start the Environment**
   Run the following terminal command from the project root (`ToolMitra/`) to start Postgres and the FastAPI backend:
   ```bash
   docker compose up -d --build
   ```

2. **Generate Database Migrations**
   Because we just defined the database schema, we must tell Alembic to generate our tables inside the Postgres database.
   Run inside the backend container automatically by executing:
   ```bash
   docker compose exec api alembic revision --autogenerate -m "Initial schema setup"
   ```

3. **Apply Database Migrations**
   ```bash
   docker compose exec api alembic upgrade head
   ```

4. **Verify Backend Status**
   Navigate to [http://localhost:8000/docs](http://localhost:8000/docs) in your browser. You should see the interactive Swagger UI and the `/health` endpoint.

## Stopping the environment
When you are done testing, you can stop the environment:
```bash
docker compose down
```
If you want to absolutely wipe the database to start from scratch:
```bash
docker compose down -v
```
