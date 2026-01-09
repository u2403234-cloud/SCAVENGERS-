# AI Travel Planner

An agentic AI travel planning application powered by Google Gemini AI.

## Features

- 🤖 **Researcher Agent** - Gathers accurate, real-time travel data
- 📅 **Planner Agent** - Creates optimized day-wise itineraries
- 💰 **Cost Calculator** - Detailed cost breakdown with tier comparison
- 💱 **Multi-Currency** - Support for 15+ currencies
- 🎨 **Modern UI** - Clean, professional dark theme

## Architecture

```
travel-agent/
├── backend/
│   ├── agents/
│   │   ├── researcherAgent.js   # Fetches travel data via Gemini
│   │   └── plannerAgent.js      # Generates itineraries
│   ├── services/
│   │   ├── costCalculator.js    # Cost calculations
│   │   ├── currencyService.js   # Currency conversion
│   │   └── searchService.js     # Fallback data
│   ├── routes/
│   │   └── planRoute.js         # API endpoints
│   ├── server.js                # Express server
│   └── .env                     # API keys (not in repo)
│
└── frontend/
    └── src/
        ├── components/
        │   ├── TravelForm.jsx    # Input form
        │   ├── CostBreakdown.jsx # Cost display
        │   └── Itinerary.jsx     # Day-wise plan
        ├── App.jsx               # Main app
        └── index.css             # Styling
```

## Setup

### Prerequisites
- Node.js 18+
- Gemini API Key ([Get one here](https://makersuite.google.com/app/apikey))

### Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:
```env
GEMINI_API_KEY=your_api_key_here
PORT=5000
```

Start the server:
```bash
npm start
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/plan` | POST | Generate travel plan |
| `/api/plan/currencies` | GET | List available currencies |
| `/api/plan/destinations` | GET | List supported destinations |
| `/api/health` | GET | Health check |

### Request Example

```json
POST /api/plan
{
  "destination": "Tokyo, Japan",
  "days": 5,
  "people": 2,
  "tier": "mid",
  "interests": "Culture, Food",
  "currency": "USD",
  "maxBudget": 3000
}
```

## Supported Currencies

USD, EUR, GBP, JPY, INR, AUD, CAD, SGD, AED, THB, MYR, CHF, CNY, KRW, NZD

## How It Works

1. **User Input** → Destination, duration, preferences
2. **Researcher Agent** → Queries Gemini for real destination data
3. **Cost Calculator** → Computes costs for all tiers
4. **Planner Agent** → Generates optimized itinerary
5. **Currency Service** → Converts to selected currency
6. **Frontend** → Displays beautiful results

## Tech Stack

**Backend:**
- Node.js + Express
- Google Generative AI (Gemini 1.5 Flash)
- dotenv for configuration

**Frontend:**
- React 18
- Vite
- Modern CSS

## License

MIT
