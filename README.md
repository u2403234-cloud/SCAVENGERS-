# SCAVENGERS - Web Development Projects 🚀

A collection of modern web development projects showcasing frontend and full-stack technologies.

[![GitHub](https://img.shields.io/badge/GitHub-u2403234--cloud-blue)](https://github.com/u2403234-cloud)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## 📁 Projects Overview

| Project | Description | Tech Stack |
|---------|-------------|------------|
| [3D Shape Viewer](./3d-shape-viewer) | Interactive 3D cube with Three.js | HTML, CSS, JS, Three.js |
| [To-Do List](./to-do-list) | Simple task management app | HTML, CSS, JS, LocalStorage |
| [AI Travel Planner](./travel-agent) | AI-powered travel itinerary generator | Node.js, React, Gemini AI |

---

## 🎲 3D Shape Viewer

An interactive 3D object viewer built with Three.js featuring:
- Rotating 3D cube with dynamic gradient colors
- Click to stop/start rotation
- Drag to manually rotate the object
- Hover effects with glow animation
- Object information panel on click

**Run:** Simply open `3d-shape-viewer/index.html` in a browser

---

## ✅ To-Do List App

A clean, minimal to-do list application with:
- Add/remove tasks
- Mark tasks as complete
- Persistent storage using LocalStorage
- Modern, responsive design

**Run:** Open `to-do-list/index.html` in a browser

---

## 🌍 AI Travel Planner

A full-stack agentic AI travel planning application featuring:

### Features
- **Researcher Agent** - Gathers accurate travel data using Google Gemini AI
- **Planner Agent** - Creates optimized day-wise itineraries
- **Cost Calculator** - Detailed breakdown with tier comparison (Budget/Standard/Premium)
- **Multi-Currency** - Support for 15+ currencies (USD, EUR, GBP, JPY, INR, etc.)
- **Modern UI** - Clean, professional dark theme with React

### Architecture
```
travel-agent/
├── backend/           # Node.js + Express API
│   ├── agents/        # AI Agents (Researcher, Planner)
│   ├── services/      # Cost calculator, currency converter
│   └── routes/        # API endpoints
└── frontend/          # React + Vite UI
    └── src/components # TravelForm, CostBreakdown, Itinerary
```

### Setup
```bash
# Backend
cd travel-agent/backend
npm install
# Add GEMINI_API_KEY to .env file
npm start

# Frontend (new terminal)
cd travel-agent/frontend
npm install
npm run dev
```

---

## 🛠️ Tech Stack

**Frontend:**
- HTML5, CSS3, JavaScript (ES6+)
- React 18 + Vite
- Three.js for 3D graphics

**Backend:**
- Node.js + Express
- Google Generative AI (Gemini 1.5 Flash)

---

## 👥 Team SCAVENGERS

Built with ❤️ by Team SCAVENGERS

## 📄 License

MIT License - feel free to use this code for your own projects!
