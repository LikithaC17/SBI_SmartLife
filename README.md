<<<<<<< HEAD
# SBI SmartLife — Agentic AI Financial Engagement Companion
### GFF 2026 Hackathon Prototype MVP (Digital Engagement Pillar)

SBI SmartLife is an agentic banking companion prototype designed for the **SBI Hackathon @ GFF 2026**. It showcases how a network of coordinated, proactive AI agents can analyze customer spending patterns, goals, and life events to deliver personalized relationship-management engagement directly on the mobile banking dashboard.

---

## 💻 Tech Stack
- **Frontend:** React (TypeScript) + Vite + Tailwind CSS v4 + Recharts
- **Backend:** FastAPI (Python 3.14 compatible) + SQLite 3 (`smartlife.db`)
- **Agent Framework:** Coordinated Multi-Agent Orchestrator with intent parsing, fallback mock matching, and execution logging.

---

## 🗄️ Database Architecture
The backend uses a local SQLite database (`backend/smartlife.db`) structured across 9 tables to persist user records:

1. **`users`**: Customer profiles (Name, Age, Occupation, Income, Balances, Health Score).
2. **`transactions`**: Double-entry ledger (Description, Category, Date, Merchant, Type).
3. **`goals`**: Goal Planner tracking (Name, Category, Target amount, Current savings, Deadlines, Recommended contributions).
4. **`notifications`**: User alert inbox (Type, Title, Message, Read status).
5. **`financial_scores`**: Logged history of score audits (Savings rate, Spending control, Emergency fund, Goal progress, Consistency).
6. **`ai_conversations`**: Chat conversation threads and lists of agents involved.
7. **`agent_activities`**: Step-by-step logs of multi-agent pipeline tasks (Financial Coach, Spending Intelligence, etc.).
8. **`life_events`**: Tracked history of simulated customer events (Salary updates).
9. **`reports`**: Cached metrics for statement PDF generations.

---

## 🔑 Demo Account Credentials
For evaluation and presentation, a pre-seeded demo user is provided:
- **Email:** `demo@ai`
- **Password:** `demo@ai`

*You may also bypass credentials check instantly by selecting **"Try Demo Account"**.*

---

## 🚀 Setup & Launch Instructions

### 1. Backend Server Setup
Navigate to the `backend/` directory, install packages, and boot uvicorn:
```bash
cd backend
pip install -r requirements.txt

# Initialise and seed smartlife.db SQLite database
python app/db.py

# Launch FastAPI server
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### 2. Frontend Portal Setup
Navigate to the `frontend/` directory, install NPM modules, and start Vite:
```bash
cd frontend
npm install

# Run Vite dev server (binds to http://localhost:5173)
npm run dev
```

---

## ⏱️ 3-Minute Hackathon Demo Script
1. **Login & Protect Routing:** Sign in with `demo@ai` / `demo@ai` (stored in persistent `localStorage` session).
2. **Live Dashboard & Scores:** Observe Likitha C.'s (Age 21) initial 82/100 score, dynamically computed from database balances.
3. **Transaction Ledgers:** Go to **Transactions** page. Add a Swiggy order expense (₹450). Watch the dashboard spending and scores update. Delete an expense and notice the recalculation.
4. **Active Goal Planner:** Go to **Goals**. Add a ₹2,000 savings contribution to "Travel Fund". Watch it swipe from the balance, post to transactions, and recalculate recommendation timeline logs.
5. **AI Financial Coach:** Go to **Financial Coach** page. Ask "Am I financially healthy?" or "How do I save ₹5,000 this month?". Observe the **Agent Workflow Visualizer** show the step-by-step collaboration tree of the Orchestrator, Coach, and Spending agents.
6. **Life Event Simulation:** Go to **Life Events**. Trigger "Salary Increase (+₹8,000)". Review how the Life Event Agent recalculates the budget, updates her income, triggers a notification, and logs the execution.
7. **Printable Statements:** Go to **Reports** and click **Print Statement** to output a formatted PDF report.
=======
# SBI_SmartLife
>>>>>>> bfa3327672cf7059461a93dad2d1b91c4da13679
