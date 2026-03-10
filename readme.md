# Food Waste Management and Redistribution Platform

Role-based full-stack platform connecting Hotels and NGOs for surplus food donation, pickup, and analytics.

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Auth: JWT + RBAC
- Reports: JSON, CSV, PDF export
- Database: In-memory demo data (no database required)

## Demo Credentials

- Hotel: `hotel@demo.com / hotel123`
- NGO: `ngo@demo.com / ngo123`
- Admin: `admin@demo.com / admin123`

## Run

1. Install dependencies

```bash
npm install --prefix server
npm install --prefix client
```

2. Start backend

```bash
npm run dev:server
```

3. Start frontend (new terminal)

```bash
npm run dev:client
```

4. Open `http://localhost:5173`

## Environment Variables

- `JWT_SECRET`
- `JWT_TTL`
- `JWT_TTL`

## Role Portals

- `/login/hotel`
- `/login/ngo`
- `/login/admin`

## API Endpoints

### Authentication

- `POST /auth/register`
- `POST /auth/login`

### Food Upload

- `POST /food/upload`
- `GET /food/list`

### NGO Pickup

- `POST /pickup/request`
- `GET /pickup/history`

### Reports

- `GET /reports/weekly`
- `GET /reports/monthly`
- Optional format: `?format=json|csv|pdf`

### Admin

- `GET /admin/users`
- `GET /admin/activity`

### Legacy Compatibility

- `GET /waste-data`
- `GET /surplus-list`
- `POST /upload-surplus`
- `POST /accept-pickup`

## Example Payloads

### Login

```json
{
  "email": "hotel@demo.com",
  "password": "hotel123",
  "role": "hotel"
}
```

### Multi-item Upload

```json
{
  "supplier_name": "Hotel Paradise",
  "contact": "9876543210",
  "pickup_location": "MG Road, Bengaluru",
  "items": [
    {
      "name": "Rice",
      "category": "Grains",
      "quantity": "5 kg",
      "expiry": "4 hours"
    },
    {
      "name": "Vegetable Curry",
      "category": "Curry",
      "quantity": "3 kg",
      "expiry": "3 hours"
    }
  ]
}
```

## Data Storage

The app uses in-memory demo data stored in `server/src/lib/db.js` containing:

- `users`
- `suppliers`
- `foodItems`
- `pickups`
- `reports`
- `systemActivity`
- `wasteData`

**Note:** Data is not persisted between server restarts.

## Project Structure

```text
.
├── .env.example
├── client
│   └── src
│       ├── api.js
│       ├── App.jsx
│       ├── components
│       ├── context
│       ├── pages
│       └── styles.css
├── server
│   ├── db
│   │   └── migrations
│   │       └── 001_init_collections.mongodb.js
│   ├── src
│   │   ├── index.js
│   │   ├── lib
│   │   │   ├── auth.js
│   │   │   ├── db.js
│   │   │   ├── reports.js
│   │   │   └── store.js
│   │   └── middleware
│   │       └── auth.js
│   └── package.json
└── readme.md
```
