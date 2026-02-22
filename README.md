# 📓 DevLog API

A RESTful API for developers to log daily work, track productivity, and generate weekly summaries — built with Node.js, Express, TypeScript, and MongoDB.

> Built this out of a real personal need: I kept forgetting what I worked on during standups. DevLog solves that.

---

## ✨ Features

- 🔐 **JWT Authentication** — register, login, protected routes
- 📝 **Daily Log CRUD** — create, read, update, delete work logs
- 🏷️ **Tech Tag Filtering** — filter logs by tag (e.g. `Node.js`, `MongoDB`)
- 📁 **Project Filtering** — group and filter logs by project name
- 📊 **Weekly Summary** — aggregated stats: total hours, avg mood, top tags, projects touched
- 🔢 **Tag Stats** — see which technologies you've been spending most time on
- 🛡️ **Rate Limiting** — 500 requests/hour per IP
- ✅ **Input Validation** — via `express-validator` on all endpoints

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Language | TypeScript |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Validation | express-validator |
| Deploy | Render |

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) free tier)

### Installation

```bash
git clone https://github.com/YOUR_USERNAME/devlog-api.git
cd devlog-api
npm install
cp .env.example .env   # fill in your values
npm run dev
```

---

## ⚙️ Environment Variables

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/devlog
JWT_SECRET=your_secret_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

---

## 📡 API Reference

### Auth

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Create account | ❌ |
| POST | `/api/auth/login` | Login, get token | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |

### Logs

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/logs` | Create a log entry | ✅ |
| GET | `/api/logs` | Get all your logs (with filters) | ✅ |
| GET | `/api/logs/:id` | Get a single log | ✅ |
| PATCH | `/api/logs/:id` | Update a log | ✅ |
| DELETE | `/api/logs/:id` | Delete a log | ✅ |
| GET | `/api/logs/summary/weekly` | Weekly productivity summary | ✅ |
| GET | `/api/logs/summary/tags` | Tag usage statistics | ✅ |

### Query Parameters for `GET /api/logs`

| Param | Type | Example | Description |
|---|---|---|---|
| `project` | string | `devlog-api` | Filter by project name (partial match) |
| `tag` | string | `Node.js` | Filter by a specific tech tag |
| `status` | string | `completed` | Filter by status |
| `startDate` | ISO date | `2024-01-01` | Logs from this date |
| `endDate` | ISO date | `2024-01-31` | Logs up to this date |
| `page` | number | `1` | Page number |
| `limit` | number | `10` | Results per page (max 50) |

---

## 📦 Sample Requests

### Register
```json
POST /api/auth/register
{
  "name": "Gunja Shah",
  "email": "gunja@example.com",
  "password": "password123"
}
```

### Create a Log
```json
POST /api/logs
Authorization: Bearer <token>

{
  "title": "Built weekly summary aggregation",
  "description": "Wrote MongoDB aggregation pipeline to compute weekly hours, avg mood and top tags per user.",
  "project": "devlog-api",
  "tags": ["Node.js", "MongoDB", "TypeScript", "Express"],
  "status": "completed",
  "mood": 4,
  "timeSpentMinutes": 120,
  "logDate": "2024-01-15"
}
```

### Weekly Summary Response
```json
GET /api/logs/summary/weekly?date=2024-01-15
Authorization: Bearer <token>

{
  "success": true,
  "message": "Weekly summary generated.",
  "data": {
    "weekStart": "2024-01-15T00:00:00.000Z",
    "weekEnd": "2024-01-21T23:59:59.999Z",
    "totalLogs": 5,
    "totalMinutes": 420,
    "totalHours": 7,
    "avgMood": 3.8,
    "completedCount": 4,
    "blockedCount": 1,
    "projects": ["devlog-api", "portfolio"],
    "topTags": [
      { "tag": "Node.js", "count": 4 },
      { "tag": "TypeScript", "count": 3 },
      { "tag": "MongoDB", "count": 2 }
    ]
  }
}
```

---

## 📁 Project Structure

```
src/
├── config/
│   └── db.ts               # MongoDB connection
├── controllers/
│   ├── authController.ts   # Register, login, getMe
│   └── logController.ts    # CRUD + aggregation
├── middleware/
│   ├── auth.ts             # JWT protect middleware
│   ├── validators.ts       # express-validator rules
│   └── errorHandler.ts     # Global error handler
├── models/
│   ├── User.ts             # User schema + password hashing
│   └── Log.ts              # Log schema with indexes
├── routes/
│   ├── authRoutes.ts
│   └── logRoutes.ts
├── utils/
│   ├── apiResponse.ts      # Consistent response format
│   └── jwt.ts              # Token generation/verification
├── app.ts                  # Express app setup
└── server.ts               # Entry point
```

---

## 🌐 Live Demo

Deployed on Render: `https://devlog-api.onrender.com`

Health check: `GET /health`

---

## 👩‍💻 Author

**Gunja Shah** — [LinkedIn](https://linkedin.com/in/yourprofile) · [GitHub](https://github.com/yourusername)
