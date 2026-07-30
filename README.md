# Smart Logistics Control Tower — Phase 1 Foundation

An AI-powered, real-time logistics control tower dashboard that unifies shipment tracking, fleet management, inventory monitoring, carrier evaluation, returns, and predictive delay alerts.

---

## Technical Architecture

- **Backend**: Python 3.10+ with FastAPI, SQLAlchemy (PostgreSQL-compatible design), SQLite database for local dev.
- **Simulator**: Asynchronous real-time feed simulator updating GPS coordinates & shipment status.
- **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons, Leaflet, Recharts.

---

## Quick Setup & Local Execution Guide

### Prerequisites
- Python 3.10+
- Node.js v18+ & npm

---

### Step 1: Backend Setup & Database Seeding

1. Open a terminal in `backend/`:
   ```bash
   cd backend
   ```

2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Seed the SQLite database (`logistics.db`) and generate the static supply chain CSV (`supply_chain_dataset.csv`):
   ```bash
   python data/seed_data.py
   ```

4. Launch the FastAPI server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   *The backend will run at `http://localhost:8000`. Interactive API Docs are available at `http://localhost:8000/docs`.*

---

### Step 2: Frontend Setup & Execution

1. Open a second terminal in `frontend/`:
   ```bash
   cd frontend
   ```

2. Install Node dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend dashboard will be available at `http://localhost:5173`.*

---

## Phase 1 REST API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/shipments` | GET | Retrieve all shipments (supports optional `?status=` and `?carrier_id=`) |
| `/shipments/{id}` | GET | Retrieve a specific shipment by ID |
| `/carriers` | GET | Retrieve list of all 3PL & in-house carrier partners |
| `/vehicles` | GET | Retrieve fleet vehicles and current locations |
| `/drivers` | GET | Retrieve driver hours and compliance status |
| `/warehouses` | GET | Retrieve warehouse hubs and capacity |
| `/inventory` | GET | Retrieve stock levels per SKU and reorder alerts |
| `/routes` | GET | Retrieve predefined supply chain transit routes |
| `/returns` | GET | Retrieve return requests linked to shipments |
| `/exceptions` | GET | Retrieve active disruptions and breakdown exceptions |
| `/notifications` | GET | Retrieve customer notification log |
| `/simulator/status` | GET | Check whether live GPS simulator feed is active |
| `/simulator/toggle` | POST | Toggle live simulator ON / OFF |
| `/simulator/step` | POST | Manually trigger 1 simulation step |

---

## Testing & Verification Instructions for Phase 1

1. **Backend Verification**:
   - Access `http://localhost:8000/shipments` in browser or curl to verify 12 seeded shipments are returned in JSON format.
   - Check `http://localhost:8000/docs` to test interactive endpoints.

2. **Frontend Verification**:
   - Access `http://localhost:5173`.
   - Verify the top bar displays **Backend Connected**.
   - Click **Step Feed** or **Start Simulator** to observe live shipment location pings updating in real time.
