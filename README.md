# ToolMitra - Intelligent Manufacturing Toolroom Platform

ToolMitra is a comprehensive, AI-driven manufacturing tool lifecycle and cost allocation platform. It brings strict end-to-end traceability to factory toolrooms, transforming how tools are issued, inspected (via AI vision), and ultimately how their costs are apportioned down to the exact Part and Project (Cost Per Component - CPC).

## Project Overview

Modern manufacturing facilities struggle with true tool cost allocation. A carbide insert might have 4 edges and be used across 3 different projects before being scrapped. Traditional ERPs struggle to track this partial consumption. 

ToolMitra solves this by tracking:
- Tool check-out / check-in events.
- AI-based wear inspection on return.
- Apportioning tool capital cost strictly based on edges consumed, regrinds, or life cycles depleted.
- Providing high-fidelity Finance Drill-down views (Project -> Part -> Tool) for absolute cost transparency.

## Tech Stack

This repository uses a modern, monorepo architecture:
- **Frontend**: Next.js 14, React 18, Tailwind CSS, shadcn/ui (Lucide icons).
- **Backend**: FastAPI (Python), PostgreSQL, SQLAlchemy (Pydantic models).
- **Infrastructure**: Docker & Docker Compose for seamless local development.

## Folder Structure

```text
ToolMitra/
├── apps/
│   ├── api/                 # FastAPI Backend (Python)
│   │   ├── app/             # Routers, Services, Models, Schemas
│   │   ├── tests/           # Pytest suite
│   │   └── Dockerfile
│   └── web/                 # Next.js Frontend (React)
│       ├── src/
│       │   ├── app/         # Next.js App Router (Dashboard, Library, Return)
│       │   ├── components/  # Reusable UI (Finance Module, etc.)
│       │   └── lib/         # State Management (Zustand/Context), Utils
│       ├── package.json
│       ├── tailwind.config.ts
│       └── Dockerfile
├── docs/                    # Architecture and API documentation
├── docker-compose.yml       # Local development orchestration
└── README.md                # This file
```

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)
- Docker & Docker Compose (Optional, but recommended)

### Running Locally (Docker - Recommended)

1. Clone the repository.
2. From the root directory, run:
   ```bash
   docker-compose up --build
   ```
3. Access the web interface at `http://localhost:3000`.
4. Access the API Swagger documentation at `http://localhost:8000/docs`.

### Running Locally (Manual Install)

**Frontend (Next.js)**
```bash
cd apps/web
npm install
npm run dev
```

**Backend (FastAPI)**
```bash
cd apps/api
python -m venv venv
source venv/bin/activate  # (or venv\Scripts\activate on Windows)
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Mock Login Roles (Demo Mode)

The frontend currently operates with a mock context store for demonstration purposes. Use the following PINs at the login screen to explore different personas:

- `1111` - **Operator**: Can issue and return tools to the machine line.
- `2222` - **Manager**: Oversees the toolroom, handles quarantines, and reviews AI inspection overrides.
- `3333` - **Finance**: Accesses the deep drill-down CPC (Cost Per Component) analysis module.

## Screen / Module Overview

- **Kiosk Login**: Fast, numeric-pad PIN entry designed for shop-floor touch screens.
- **Operator Dashboard**: View active work order assignments, 1-click issue, 1-click return.
- **AI Return Flow**: Simulates capturing an image of the returned tool, parsing wear, and recommending Re-use, Regrind, or Scrap.
- **Finance Module**: A multi-layered drill-down interface:
  1. **Overview**: Top-level project grid with total allocated cost and CPC.
  2. **Project View**: Breakdown of parts machined within that project.
  3. **Part View**: Exact tool-by-tool cost contribution.
  4. **Tool View**: Complete lifecycle timeline showing how a tool's cost was split across different projects over its life.

## Future Integration Points

- **RFID / Barcode**: `apps/web/src/app/library/page.tsx` is structured to accept HID keyboard wedge input from barcode scanners.
- **Camera Feed**: `apps/web/src/app/return/page.tsx` simulates image capture but is ready for a `navigator.mediaDevices.getUserMedia` integration.
- **AI Inference**: The FastAPI backend is structured to integrate with OpenCV or cloud ML models to analyze tool wear images.
- **ERP / Google Sheets Sync**: Future integrations can be added in the `apps/api/app/services` directory to export end-of-shift transaction logs.

## Known Assumptions

- **CPC Allocation Rule**: Cost is strictly apportioned. For edge-based tools, `Allocated Cost = (Purchase Cost / Total Usable Edges) * Edges Consumed`.
- **Regrind Amortization**: When a tool is reground, the regrind cost is added to the tool's capital basis and amortized over the remaining usable life.

---
*Built for modern, data-driven manufacturing.*
