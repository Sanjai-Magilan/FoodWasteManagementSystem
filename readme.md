# Smart Food Waste Management System (Prototype)

A full-stack demo prototype that monitors restaurant food waste and redistributes fresh surplus food to NGOs.

## Tech Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Charts: Chart.js (`react-chartjs-2`)
- Data storage: JSON file (`server/src/data/store.json`)

## Features
- Restaurant Dashboard
  - Waste statistic cards
  - Weekly waste trend chart
  - AI recommendation panel
  - Quick action to upload surplus
- Surplus Food Upload Page
  - Donation form and confirmation message
  - Persists submissions in JSON storage
- NGO Dashboard
  - View available donation cards
  - Accept pickup and update status to `Pickup Accepted`
- Waste Analytics
  - Total waste and category metrics
  - Pie chart for waste distribution
- Navigation
  - `Dashboard | Waste Analytics | Upload Surplus | NGO Panel`

## Backend API
- `GET /waste-data`
- `POST /upload-surplus`
- `GET /surplus-list`
- `POST /accept-pickup`

## Run Locally

### 1) Install dependencies
```bash
npm install --prefix server
npm install --prefix client
```

### 2) Start backend
```bash
npm run dev:server
```
Backend runs at `http://localhost:5000`.

### 3) Start frontend (new terminal)
```bash
npm run dev:client
```
Frontend runs at `http://localhost:5173`.

## Demo Notes
- Waste data and AI recommendations are seeded in `server/src/data/store.json`.
- NGO distance values are mock values.
- New surplus uploads and pickup acceptances update the same JSON store.
