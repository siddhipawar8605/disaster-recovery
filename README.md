# 🛰️ DisasterConnect

**A premium, full-stack Disaster Response Coordination Platform** that connects
victims, volunteers, and administrators in real time — with AI-assisted triage,
live geospatial maps, and instant alerts when every second counts.

<p align="center">
  <em>React · Node/Express · MySQL · JWT · Socket.io · Google Maps · OpenAI · Tailwind CSS</em>
</p>

---

## ✨ Features

### Roles
| Role | Can do |
|------|--------|
| **Victim** | Register/login, report incidents with photos + GPS, view status, track assigned volunteer |
| **Volunteer** | View nearby reports by severity, accept requests, update rescue progress, mark complete, route to scene |
| **Admin** | Dashboard & analytics, manage users/volunteers, oversee all reports, live operations map |

### Platform
- 🔐 **JWT auth** with bcrypt password hashing and **role-based access control**
- 🧠 **AI triage** — analyzes each report, assigns **severity** (Low/Medium/High/Critical), suggests **resources** and a **response recommendation** (OpenAI, with a built-in offline heuristic fallback so it works with no key)
- ⚡ **Real-time** via Socket.io — new-disaster alerts, assignment & status notifications
- 🗺️ **Google Maps** — incident & volunteer markers, directions/routing (premium static fallback when no key)
- 📊 **Analytics** — severity mix, status distribution, 14-day volume trend (Recharts)
- 🖼️ **Image uploads** via Multer
- 🎨 **Premium responsive UI** — glassmorphism, aurora gradients, dark theme, Framer Motion

---

## 🗂️ Project structure

```
disaster-response-coordination-platform/
├── server/                       # Node + Express + MySQL API
│   ├── db/schema.sql             # Database schema (users, requests, assignments, notifications)
│   ├── .env.example
│   └── src/
│       ├── index.js              # App entry + route mounting
│       ├── socket.js             # Socket.io (JWT-auth handshake, rooms, emitters)
│       ├── config/db.js          # MySQL connection pool
│       ├── middleware/
│       │   ├── auth.js           # authenticate + authorize(role)
│       │   └── upload.js         # Multer image uploads
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── requestController.js
│       │   ├── assignmentController.js
│       │   ├── adminController.js
│       │   ├── aiController.js
│       │   └── notificationController.js
│       ├── routes/               # auth, requests, assignments, admin, ai, notifications
│       ├── utils/
│       │   ├── ai.js             # OpenAI + heuristic analysis
│       │   └── notify.js         # persist + push notifications
│       └── scripts/
│           ├── initDb.js         # create DB + tables
│           └── seed.js           # demo users + reports
│
└── client/                       # React + Vite + Tailwind
    ├── .env.example
    └── src/
        ├── main.jsx  App.jsx  index.css
        ├── context/              # AuthContext, SocketContext
        ├── lib/                  # api (axios), format helpers
        ├── components/           # AppLayout, AuthShell, MapView, DisasterCard,
        │                         #   NotificationBell, Logo, ProtectedRoute, ui.jsx
        └── pages/
            ├── Home.jsx              # Landing
            ├── Login.jsx  Register.jsx
            ├── VictimDashboard.jsx   ReportDisaster.jsx
            ├── VolunteerDashboard.jsx
            ├── AdminDashboard.jsx    Analytics.jsx  ManageUsers.jsx  LiveMap.jsx
            ├── DisasterDetails.jsx
            └── NotFound.jsx
```

---

## 🗄️ Database tables

- **users** — `id, name, email, password, role, phone, latitude, longitude, is_available, avatar_url, created_at`
- **requests** — `id, victim_id, title, description, location, latitude, longitude, image_url, severity, status, ai_resources, ai_recommend, created_at, updated_at`
- **assignments** — `id, request_id, volunteer_id, status, progress_note, accepted_at, completed_at`
- **notifications** — `id, user_id, title, message, type, is_read, created_at`

Full DDL in [`server/db/schema.sql`](server/db/schema.sql).

---

## 🚀 Setup

### Prerequisites
- Node.js 18+
- MySQL 8+

### 1) Backend

```bash
cd server
npm install
cp .env.example .env        # Windows: copy .env.example .env
#  → edit .env with your MySQL password + (optional) OPENAI_API_KEY + JWT_SECRET

npm run db:init             # creates the database + tables from schema.sql
npm run db:seed             # (optional) demo users & reports
npm run dev                 # http://localhost:5000
```

### 2) Frontend

```bash
cd client
npm install
cp .env.example .env        # Windows: copy .env.example .env
#  → add VITE_GOOGLE_MAPS_API_KEY for live maps (works without it via fallback)

npm run dev                 # http://localhost:5173
```

The Vite dev server proxies `/api`, `/uploads`, and `/socket.io` to the
backend on port 5000 — no CORS config needed in development.

### Demo logins (after `npm run db:seed`)
| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@disasterconnect.io` | `password123` |
| Volunteer | `volunteer@disasterconnect.io` | `password123` |
| Victim | `victim@disasterconnect.io` | `password123` |

---

## 🔑 Environment variables

### `server/.env`
| Var | Description |
|-----|-------------|
| `PORT` | API port (default 5000) |
| `CLIENT_URL` | Frontend origin for CORS/sockets |
| `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` | MySQL connection |
| `JWT_SECRET` / `JWT_EXPIRES_IN` | Token signing |
| `OPENAI_API_KEY` / `OPENAI_MODEL` | AI triage (optional — falls back to heuristic) |
| `UPLOAD_DIR` / `MAX_UPLOAD_MB` | Image uploads |

### `client/.env`
| Var | Description |
|-----|-------------|
| `VITE_GOOGLE_MAPS_API_KEY` | Maps JS + Directions API (optional — premium fallback otherwise) |
| `VITE_API_URL` | Override API base (defaults to proxy) |

---

## 📡 API reference

### Auth — `/api/auth`
| Method | Path | Body | Access |
|--------|------|------|--------|
| POST | `/register` | name, email, password, role, phone | public |
| POST | `/login` | email, password | public |
| GET | `/me` | — | any |
| PATCH | `/location` | latitude, longitude, is_available | volunteer |

### Requests — `/api/requests`
| Method | Path | Access |
|--------|------|--------|
| POST | `/` (multipart, field `image`) | victim |
| GET | `/mine` | victim |
| GET | `/nearby?lat&lng&radius` | volunteer |
| GET | `/` (`?status&severity`) | admin, volunteer |
| GET | `/:id` | any |
| POST | `/:id/reanalyze` | admin |
| DELETE | `/:id` | admin |

### Assignments — `/api/assignments` (volunteer)
| Method | Path |
|--------|------|
| GET | `/mine` |
| POST | `/:id/accept` |
| PATCH | `/:id/progress` (status, progress_note) |

### Admin — `/api/admin` (admin)
`GET /stats` · `GET /map` · `GET /users` · `PATCH /users/:id/role` · `DELETE /users/:id`

### AI — `/api/ai`
`POST /analyze` (title, description, location) → `{ severity, resources[], recommendation }`

### Notifications — `/api/notifications`
`GET /` · `PATCH /:id/read` · `PATCH /read-all`

---

## 🔌 Real-time events (Socket.io)
| Event | Direction | Payload |
|-------|-----------|---------|
| `disaster:new` | server → volunteers/admins | full report |
| `request:updated` | server → victim/admins | `{ id, status }` |
| `notification` | server → user | `{ title, message, type }` |
| `volunteer:location` | volunteer → admins | `{ volunteerId, lat, lng }` |

Sockets authenticate using the same JWT (`auth.token` in the handshake).

---

## 🧠 How AI triage works
`server/src/utils/ai.js` sends the report to OpenAI and expects JSON
`{ severity, resources, recommendation }`. If `OPENAI_API_KEY` is unset or the
call fails, it transparently falls back to a deterministic keyword heuristic, so
the platform is fully functional out-of-the-box.

---

## 📜 License
MIT — built for rapid, coordinated disaster response.
