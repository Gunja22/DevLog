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