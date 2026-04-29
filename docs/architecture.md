# Architecture & Tech Stack

ToolMitra is designed from the bottom up to be robust, performant, and eventually scalable.

## Tech Stack Overview
1. **Frontend**: Next.js 14 (App Router) + Tailwind CSS + shadcn/ui.
2. **Backend**: FastAPI + Python 3.12.
3. **Database**: PostgreSQL + SQLAlchemy (ORM) + Alembic (Migrations).
4. **Environment**: Docker & Docker Compose.

## Core Domain Models
- **Factory & Machine**: A physical location containing machines where jobs run.
- **Job**: A specific project/work-order with a target quantity of parts.
- **Tool**: The physical cutting tool (e.g. an endmill or insert).
- **ToolSide**: A single usable edge/orientation of a Tool.
- **ToolUsageEvent**: Records the *issue* of a ToolSide to a Job.
- **ToolReturnEvent**: Records when that ToolSide comes back, along with images and feedback.
- **WearAnalysis**: Represents AI/ML inference performed on return images.
- **CPCAllocation**: The calculated cost portion of a given usage event.

## Deployment Strategy (MVP)
For the MVP, we recommend the following deployment model:
- **Frontend**: [Vercel](https://vercel.com/) (Hobby or Pro tier). Connect your GitHub repo, and it will automatically deploy push changes.
- **Backend API**: [Render](https://render.com/) or Railway. Both have native Dockerfile support.
- **Database**: [Supabase](https://supabase.com/) Postgres or Render Managed Postgres.

## Integration Preparedness (SAP)
For future SAP integration, ToolMitra has isolated services (`Job`, `ToolMaster`). The models emit well-structured database schema types that can easily mirror SAP ERP entity states via standard batch polling or webhook endpoints.
