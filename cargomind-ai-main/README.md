# CargoMind AI: Complete Architecture & Technology Walkthrough

CargoMind AI is an advanced "Behavioral Intelligence & Supply Chain Forensics Platform." It shifts logistics from merely tracking location (GPS) to tracking the **biological and behavioral health** of a shipment using multimodal Artificial Intelligence.

---

## Running it

Backend (Python 3.11+):

```bash
cd cargomind-ai-main/backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python create_user.py yourname --role admin
SECRET_KEY=$(openssl rand -hex 32) .venv/bin/uvicorn main:app --port 8000
```

Frontend (Node 22):

```bash
cd cargomind-ai-main/frontend
npm ci
npm run dev
```

Tests: `pip install -r requirements-dev.txt && pytest` in `backend/`; `npm run lint` in `frontend/`.

### Generative AI

Both features use Claude and need API credentials on the backend (`ant auth login`, or `ANTHROPIC_API_KEY` on a server). Both send data to Anthropic and are billed per use.

| Feature | What it does | Extra setup |
|---|---|---|
| AI photo review | Tick the box when inspecting a seal: Claude compares both photos and describes what changed | None |
| AI investigator (chat) | Answers questions from saved shipments, inspections and reviews | `python setup_agent.py` |

The measured similarity and risk level are unchanged by the AI review, and the dashboard counts only those.

### Roles

| Role | Can do |
|---|---|
| `admin` | Everything, including adding, changing and removing users (Users page) |
| `inspector` | Read, register shipments, run seal inspections, use the AI chat |
| `viewer` | Read only |

Create the first admin with `create_user.py`. Accounts made before roles existed become viewers; run the same command with `--role admin` to promote one (the password stays as it was).

### Settings

| Variable | Where | Purpose |
|---|---|---|
| `SECRET_KEY` | backend | Signs sign-in tokens. Required in production. |
| `FRONTEND_URL` | backend | Comma-separated sites allowed to call the API. |
| `DATABASE_URL` | backend | Defaults to a local SQLite file. |
| `CARGOMIND_AGENT_ID`, `CARGOMIND_ENVIRONMENT_ID` | backend | AI agent; get them from `python setup_agent.py`. |
| `VITE_API_URL` | frontend | Backend address ending in `/api/v1`. |

## What is real and what is simulated

**Works on real data:** sign-in, shipment registration, seal photo comparison, the forensic report download, the dashboard figures and chart, the AI investigator (once set up), and the optional AI photo review (needs Claude API credentials).

**Simulated, with fixed sample data:** the three sample shipments, the IoT simulator, cargo replay, and the `/ai/predict-anomaly`, `/ai/trust-score`, `/ai/investigation` and `/ai/analyze-audio` endpoints. There is no blockchain: reports carry a SHA-256 fingerprint.

The descriptions below include the original concept, not only what is built.

---

## 🛠 The Technology Stack

### 1. Frontend (The Command Center)
*   **Framework:** React 18 built with Vite for blazing-fast Hot Module Replacement (HMR).
*   **Styling:** Tailwind CSS v4 for utility-first styling and custom "Glassmorphism" enterprise aesthetics.
*   **Animations:** Framer Motion (`framer-motion`) for cinematic, smooth layout transitions and data reveals.
*   **Data Visualization:** Recharts (`recharts`) for the dashboard chart and health meters.
*   **3D Rendering:** Three.js (`three`), React Three Fiber (`@react-three/fiber`), and Drei (`@react-three/drei`) for the WebGL 3D Digital Twin.

### 2. Backend (The Nervous System)
*   **Framework:** FastAPI (Python) for asynchronous, high-performance REST APIs.
*   **Database ORM:** SQLAlchemy 2.0 running asynchronously, configured via Alembic for database migrations.
*   **Data Validation:** Pydantic for strict JSON schema enforcement.
*   **Deployment Server:** Uvicorn and Gunicorn for production-grade parallel request handling.

### 3. Artificial Intelligence (The Brains)
*   **Computer Vision:** `OpenCV` and `scikit-image` (Structural Similarity Index - SSIM) to mathematically detect microscopic seal tampering.
*   **Machine Learning:** `scikit-learn` utilizing an **Isolation Forest** (Unsupervised Anomaly Detection) and a **Random Forest Classifier** (Supervised Fraud Probability) to build a "Behavioral DNA" baseline from IoT telemetry.
*   **Natural Language Processing (NLP):** 
    *   `EasyOCR` (PyTorch) to extract text from physical invoice images.
    *   `spaCy` (OntoNotes 5 model) for Named Entity Recognition to find quantities and money.
    *   `Transformers` (`facebook/bart-large-mnli`) for Zero-Shot text classification to detect forged documents.

---

## 📂 Complete File Structure & Architecture

### `/frontend` Directory

**Core Configuration:**
*   `package.json`: Manages all Node dependencies (Three.js, Recharts, Framer Motion).
*   `vercel.json` & `.env.production`: CI/CD rules for deploying to Vercel and handling SPA routing.
*   `index.css`: Contains the raw CSS for the dark-mode background gradients, glass-panel utilities, and pulsing neon animations.

**`src/App.jsx` (The Layout Controller):**
*   Acts as the central router holding the sidebar and the main viewing pane. 
*   It globally renders the `<CargoCopilot />` (so the AI is always accessible) and the `<IoTSimulator />` (the demo controller).
*   Manages the Global Search Bar logic to route users directly to the Investigation tab if a high-risk shipment is searched.

**`src/components/` (The UI Modules):**
*   `Dashboard.jsx`: The main landing page. Shows counts and a 14-day chart computed from saved shipments and inspections.
*   `ShipmentDetails.jsx`: The detailed telemetry view. Houses the animated IoT sensor grids (Vibration, Temperature), the Acoustic Waveform visualization, and imports the 3D container.
*   `DigitalTwin.jsx`: The Three.js canvas. It renders a 3D box, applies metallic textures, and renders a glowing, distorted red mesh sphere at the exact coordinate of an IoT vibration strike.
*   `InvestigationCenter.jsx`: Displays the text-based AI Reasoning report. Visually renders the Cryptographic SHA-256 Blockchain Hash verifying the report's immutability.
*   `ReplayTimeline.jsx`: A cinematic, chronological playback tool. Uses `setInterval` to draw a Recharts Area graph in real-time, flipping colors from blue to red when an anomaly timeline event is hit.
*   `CargoCopilot.jsx`: The floating LLM Chatbot. Parses user text for keywords and returns sophisticated, RAG-simulated forensic analysis.
*   `IoTSimulator.jsx`: The "God Mode" hackathon tool. Dispatches global Javascript `CustomEvent` signals (`window.dispatchEvent`) to artificially inject vibration or lock breaches into the frontend UI without needing a real hardware sensor.

---

### `/backend` Directory

**Core Architecture:**
*   `main.py`: The FastAPI application instance. Handles CORS origin routing and database initialization on server startup.
*   `core/database.py`: Establishes the connection to SQLite (for the MVP) or PostgreSQL (for production).
*   `models/schema.py`: Defines the strictly relational PostgreSQL tables (`Shipment`, `CargoImage`, `SealComparison`, `InvestigationReport`, `ReplayEvent`). Uses cascading deletes.
*   `schemas/ai.py`: The Pydantic types ensuring the frontend sends exactly what the backend expects (e.g., `MLRiskRequest` expects `delays_hours` as a float).
*   `alembic/`: Autogenerated folder that tracks database schema migrations.

**`services/` (The AI Engines):**
*   `cv_engine.py`: Converts images to grayscale and runs SSIM. If the structural match is below 95%, it draws red bounding boxes around the tampered pixels using OpenCV contours.
*   `ml_risk_engine.py`: Generates synthetic telemetry matrices (`numpy`). Trains the Isolation Forest to detect if a shipment's current behavior is an "outlier" compared to historical norms.
*   `nlp_engine.py`: Orchestrates OCR reading, extracts numbers using NLP, and asks the HuggingFace Transformer model: *"Is this document authentic or suspicious?"*
*   `ai_reasoning.py`: The Synthesizer. Takes the mathematical outputs from CV, ML, and NLP and translates them into a human-readable English paragraph. Finally, it signs the JSON string with a `SHA-256` hash for blockchain immutability.

**`api/endpoints/` (The Routers):**
*   `shipments.py`: Standard CRUD endpoints for creating or reading shipment data.
*   `ai_analysis.py`: Exposes the Heavy AI layers to the frontend (`/evaluate-risk`, `/verify-invoice`, `/analyze-audio`, `/investigation/{id}`).

---

## 🌊 How the System Flows (End-to-End Workflow)

1.  **The Attack:** A shipment is sitting at Checkpoint Delta. A thief hits the door with a crowbar, breaks the seal, and swaps the paperwork.
2.  **Telemetry Spikes (IoT Simulator):** The hardware records a 4.2G vibration.
3.  **ML Risk Engine:** FastAPI receives the vibration data. The `Isolation Forest` recognizes this is outside the mathematical norm. The Trust Score drops instantly.
4.  **Digital Twin UI:** The React frontend receives the alert. The Three.js `DigitalTwin` container physically renders a red pulsing anomaly on the door. 
5.  **Forensic Auditing (CV & NLP):** To prove the attack, a port worker uploads a photo of the new lock and the new paperwork. The `cv_engine` proves the lock was swapped (SSIM fails). The `nlp_engine` proves the paperwork was altered (Quantity mismatch).
6.  **AI Synthesis:** The `ai_reasoning` engine writes the final report: *"Critical Incident: Physical tampering and document forgery confirmed."* It hashes the report for the blockchain.
7.  **Final Resolution:** The Logistics Manager uses the `Cargo Copilot` chatbot on the dashboard to ask what happened, reads the report, and stops the shipment.
