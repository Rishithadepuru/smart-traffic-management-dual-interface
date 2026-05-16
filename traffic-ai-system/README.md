# 🚦 Smart Traffic AI System v2.0
**Production-Ready Full-Stack Adaptive Traffic Signal Control**  
Network Coordination · Predictive AI · Emergency Override · Real-Time Simulation

---

## 📁 Project Structure

```
traffic-ai-system/
│
├── backend/
│   ├── app.py                        ← FastAPI entry point
│   ├── requirements.txt
│   ├── routes/
│   │   └── traffic.py                ← All API route definitions
│   ├── controllers/
│   │   └── traffic_controller.py     ← Request handlers & Pydantic models
│   └── services/
│       ├── trafficEngine.py          ← Multi-intersection simulation engine
│       └── aiLogic.py                ← AI decision, prediction, network coordination
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── main.jsx                  ← React entry point
│       ├── App.jsx                   ← Splash → Login → Dashboard routing
│       ├── styles/
│       │   └── globals.css           ← All custom CSS (neon, glass, scanner)
│       ├── services/
│       │   └── api.js                ← All backend API calls
│       ├── components/
│       │   ├── SplashScreen.jsx      ← Boot animation
│       │   ├── LoginScreen.jsx       ← Auth (admin / traffic123)
│       │   ├── MockVideoFeed.jsx     ← Animated vehicle detection feed
│       │   ├── RoadPanel.jsx         ← Per-lane panel with traffic light
│       │   ├── MetricsPanel.jsx      ← Live KPI metrics
│       │   ├── CongestionChart.jsx   ← Animated density bar chart
│       │   ├── LogPanel.jsx          ← Real-time network log
│       │   ├── HistoryTable.jsx      ← 7-day traffic history
│       │   ├── NetworkMode.jsx       ← 🆕 City-wide 3-junction panel
│       │   └── PredictionPanel.jsx   ← 🆕 AI forecasting (EWMA + trend)
│       └── pages/
│           └── Dashboard.jsx         ← Main simulation dashboard
│
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+

---

### 1. Backend Setup

```bash
cd backend
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

Backend will be live at: **http://localhost:8000**  
API docs at: **http://localhost:8000/docs**

---

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend will be live at: **http://localhost:5173**

> The Vite proxy routes `/api` → `http://localhost:8000` automatically.

---

### 3. Login Credentials

| Field       | Value        |
|-------------|--------------|
| Operator ID | `admin`      |
| Passcode    | `traffic123` |

---

## 🔌 API Endpoints

| Method | Endpoint            | Description                              |
|--------|---------------------|------------------------------------------|
| GET    | `/api/get-traffic`  | Full snapshot of all intersection states |
| POST   | `/api/simulate-step`| Advance simulation by one tick           |
| GET    | `/api/decision`     | Current active signal decisions          |
| POST   | `/api/emergency`    | Force emergency lane override            |
| POST   | `/api/configure`    | Update control mode / peak hour / network|
| POST   | `/api/reset`        | Wipe all simulation state                |
| GET    | `/api/predict`      | AI predictions for next N cycles         |
| GET    | `/api/network-status`| City-wide intersection health summary   |
| GET    | `/api/history`      | Recent tick history                      |

---

## 🆕 New Features

### 🌐 City-Wide Network Mode
- Simulates **3 intersections** simultaneously: Downtown Alpha (A), Midtown Beta (B), Uptown Gamma (C)
- Intersections **share congestion data** — if A is critical, B & C adjust signal bias
- Toggle via **"🌐 Network Mode"** button in the navbar
- Real-time visual: lane quads, connection lines, congestion fill bars

### 🔮 Predictive AI Mode
- Forecasts **next 5 cycles** of avg queue depth
- Algorithm: **Exponentially Weighted Moving Average (EWMA)** + linear trend slope
- Shows: predicted queue, trend direction (rising/falling/stable), confidence decay
- Visible once simulation has 3+ ticks of data
- Automatically logs rising trend warnings to the Network Log

---

## ⚙️ Architecture Notes

- **Backend offline tolerance**: If FastAPI is not running, the frontend degrades gracefully to full local simulation (identical to original behavior)
- **No breaking changes**: All original UI/UX, animations, glow effects, and logic are 100% preserved
- **Backend state is authoritative** for network coordination and predictions; frontend handles all visual simulation

---

## 🛑 Offline / Local-Only Mode

The frontend works completely without the backend running. The "Backend offline — running in local mode" log message will appear, and all traffic simulation, AI decisions, and history continue to work locally. Only Network Coordination and Predictive AI require the backend.
