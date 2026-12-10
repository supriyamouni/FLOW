# ResQFlow — AI-Powered Emergency Response Platform

ResQFlow is an intelligent emergency coordination platform designed for flood, cyclone, earthquake and other disaster relief operations. The platform uses a multi-agent system to automatically analyse weather, allocate supplies, dispatch vehicles and plan routes — all from the moment an emergency is reported.

**Built for**: Solo hackathon demonstration  
**Status**: Functional prototype with simulated data  
**Tech Stack**: React 18, Vite, Tailwind CSS, Recharts, localStorage

---

## 🚨 Signature Feature: Tri-Color Emergency Alert System

ResQFlow's visual emergency classification system:

- **🔴 RED ALERT** — Critical Emergency (Medical, Rescue, Life-threatening)
- **🟠 ORANGE ALERT** — Essential Supplies (Food, Water, Medicine)
- **🟡 YELLOW ALERT** — Safe Relocation (Evacuation, Transportation)
- **🆘 SOS** — Immediate life-threatening emergency

All alerts are animated with pulsing rings. Category and urgency are assessed independently — critical situations receive RED priority regardless of category.

---

## 🤖 Five Specialised AI Agents

1. **Weather Agent** (🌦️)
   - Analyses current conditions, rainfall, wind speed, river levels
   - Identifies flood risks and operational constraints (helicopter restrictions, visibility)

2. **Supply Agent** (📦)
   - Checks inventory across all warehouses
   - Calculates required quantities per person
   - Flags low-stock items and partial fulfilment scenarios

3. **Vehicle Agent** (🚤)
   - Finds available standby vehicles
   - Matches vehicle type to emergency category
   - Ranks by capacity, fuel and suitability

4. **Route Agent** (🗺️)
   - Plans delivery routes from hub to destination
   - Identifies flooded/blocked road segments
   - Recommends alternative paths

5. **Coordinator Agent** (🤖)
   - Receives outputs from all four agents
   - Calculates priority score (urgency + alert level + weather penalty)
   - Generates consolidated relief delivery plan with actionable steps

---

## 📦 Six Application Modules

| Module | Purpose |
|--------|---------|
| **1. Emergency Reporting** | Submit flood/cyclone/earthquake emergencies with Tri-Color alert selection |
| **2. Weather Monitor** | Real-time (simulated) weather, rainfall trends, river levels, risk factors |
| **3. Supply Inventory** | Track food, water, medicine across warehouses. Allocate/restock functionality |
| **4. Vehicle Tracking** | Fleet management with SVG map, fuel monitoring, assignment controls |
| **5. Route Planning** | View routes with blocked segment detection. Ground verification notices |
| **6. AI Agent Coordination** | View agent activity log, generated plans, run workflow on any pending request |

---

## 🎯 Hackathon Demo Scenarios

Three pre-filled scenarios built-in for demonstration:

1. **Scenario 1 — Medical Emergency**  
   Flood-affected village, 45 people, 3 injuries. No medical access. → RED alert

2. **Scenario 2 — Food & Water Shortage**  
   80 people sheltering, running out of supplies within 12 hours. → ORANGE alert

3. **Scenario 3 — Safe Relocation**  
   Cyclone warning, 55 coastal residents need evacuation transport. → YELLOW alert

---

## 🔄 Multi-Agent Workflow

```
Emergency Submitted
  ↓
Weather Agent analyses conditions
  ↓
Supply Agent checks inventory
  ↓
Vehicle Agent identifies units
  ↓
Route Agent plans delivery path
  ↓
Coordinator Agent generates plan
  ↓
Relief Plan (Priority, Steps, Warnings)
```

**Example output**:
- **Plan ID**: PLAN-003
- **Priority**: HIGH (score: 90)
- **Vehicle**: Supply Truck Bravo (cap: 50, fuel: 90%)
- **Route**: Central Hub → Greenfield (6.1 km, ETA 25 min)
- **Steps**: 5 actionable steps
- **Warnings**: 3 operational constraints noted

---

## 🛠 Installation & Usage

### Prerequisites
- Node.js 18+ and npm

### Quick Start
```bash
cd flow
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173)

### Build for Production
```bash
npm run build
npm run preview
```

---

## 📂 Project Structure

```
flow/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── README.md
└── src/
    ├── App.jsx                      ← Router
    ├── main.jsx                     ← Entry point
    ├── index.css                    ← Tailwind + animations
    ├── data/
    │   └── resqflowData.js          ← All sample data, localStorage API
    ├── agents/
    │   └── agentEngine.js           ← 5 AI agents + orchestrator
    ├── components/
    │   ├── EmergencyForm.jsx        ← Shared report form
    │   ├── layout/                  ← Sidebar, Topbar, AppLayout
    │   └── ui/                      ← Badge, Button, Card, Modal, AgentBadge
    └── pages/
        ├── Landing.jsx              ← Hero, Tri-Color system, features
        ├── Dashboard.jsx            ← Overview, stats, charts, alerts
        ├── ReportPage.jsx           ← Emergency submission + tracker
        ├── WeatherPage.jsx          ← Weather monitor, river levels
        ├── SuppliesPage.jsx         ← Inventory, allocate/restock
        ├── VehiclesPage.jsx         ← Fleet tracking, assignments
        ├── RoutesPage.jsx           ← Route planning, segment status
        └── AgentsPage.jsx           ← AI agents, log, plans, workflow
```

---

## ⚙️ Technical Architecture

### Data Layer
- **Storage**: localStorage for persistent state
- **Data**: `resqflowData.js` exports getters/setters for requests, supplies, vehicles, routes, plans, agent logs
- **IDs**: Auto-generated (REQ-###, PLAN-###, VH-##)
- **Reset**: `resetToDefaults()` clears all localStorage

### Agent Engine
- **Implementation**: Deterministic rule-based agents (no live API)
- **Workflow**: Sequential async calls with progress callbacks
- **Logging**: All agent actions logged with timestamp, agent, type, message
- **Plans**: Coordinator outputs consolidated JSON plan with priority, steps, warnings

### UI/UX
- **Framework**: React 18 with React Router v6
- **Styling**: Tailwind CSS with custom design tokens (navy, blush, alert colors)
- **Charts**: Recharts for bar/area/pie charts
- **Icons**: Emoji-based for hackathon speed (🚨 🌦️ 📦 🚤 🗺️ 🤖)
- **Animations**: Tailwind + custom keyframes (pulse-ring, fade-in, alert-pulse)

### Responsive Design
- **Desktop**: Expanded sidebar (248px), two-column layouts, full charts
- **Tablet**: Collapsed icon sidebar (64px), single-column where needed
- **Mobile**: Off-canvas drawer + fixed bottom nav, stacked single-column

---

## ⚠️ Important Data Notices

**All data is simulated for demonstration**:
- Vehicle positions are NOT GPS-tracked
- Weather readings are NOT from live meteorological services
- Supply quantities are NOT connected to real inventory systems
- Agent outputs are deterministic rules, NOT live AI inference
- Route conditions are based on simulated reports, NOT real-time verification

**Safety disclaimer**:
- ResQFlow does NOT confirm any route is safe
- ALL routes require ground team verification before dispatch
- Never treat agent recommendations as confirmed safe or live intelligence
- This is a hackathon prototype for demonstration purposes only

---

## 🎨 Design System

| Element | Specification |
|---------|--------------|
| **Fonts** | Plus Jakarta Sans (display), Inter (body), JetBrains Mono (code) |
| **Primary** | Navy-700 `#1e3a8a` |
| **Accent** | Blush-300 `#f4a7b9` |
| **Alert RED** | `#dc2626` |
| **Alert ORANGE** | `#ea580c` |
| **Alert YELLOW** | `#d97706` |
| **Card radius** | 16px (1rem) with 1px border |
| **Shadow** | `0 2px 12px rgba(0,0,0,0.06)` |
| **Hover shadow** | `0 6px 24px rgba(0,0,0,0.10)` |

---

## 🏆 Hackathon Highlights

### What ResQFlow Demonstrates
1. **End-to-end emergency workflow** — From alert submission to AI-generated relief plan
2. **Multi-agent coordination** — Five agents working in sequence to solve a complex problem
3. **Tri-Color alert system** — Accessible, visual emergency classification
4. **Real-time UI updates** — Agent workflow progress, log streaming, dashboard refresh
5. **Data persistence** — localStorage maintains state across sessions
6. **Responsive modern UI** — Works on desktop, tablet, mobile
7. **Modular architecture** — Clean separation of data, agents, UI components

### Technical Complexity
- 7 routed pages with shared layout
- 5 specialised agent modules with orchestrator
- LocalStorage-backed CRUD operations
- Real-time progress tracking with callbacks
- Multi-step form with validation + agent trigger
- SVG-based maps and diagrams
- Recharts integration for data visualisation
- Tailwind custom design system with animations

---

## 🚀 Future Enhancements

If this were production-ready:
- [ ] Live weather API integration (OpenWeather, IMD)
- [ ] Google Maps / Leaflet with real GPS tracking
- [ ] PostgreSQL / MongoDB backend
- [ ] WebSocket for real-time updates
- [ ] Gemini API for actual LLM-based agent reasoning
- [ ] SMS / WhatsApp notifications
- [ ] Multi-language support (Hindi, Tamil, Telugu)
- [ ] PWA for offline-first operation
- [ ] Role-based access control (Coordinator, Field Worker, Public)

---

## 📄 License

This is a hackathon demonstration project. Free to use, modify and present.

---

## 🙋 Questions?

This project was built in a compressed timeframe for hackathon demonstration. All features are functional, all buttons work, and all workflows are complete. The AI agents are deterministic (rule-based) and do not require external API keys.

**Key selling points**:
1. ✅ Fully functional — not just mockups
2. ✅ Complete multi-agent workflow with visible logs
3. ✅ Tri-Color alert system with animated buttons
4. ✅ Six integrated modules all working together
5. ✅ Three demo scenarios built-in for quick presentation
6. ✅ Works 100% offline, no API keys required
7. ✅ Clean, professional UI with responsive design

---

**ResQFlow** — _Emergency response, coordinated by AI._
