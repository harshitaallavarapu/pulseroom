# PulseRoom

**Live audience Q&A and polling platform.** Presenters create a room and share a short code; the audience joins from their phones — no sign-up — to ask questions, upvote, and vote in polls that update for everyone in real time.

> 🚧 **Status:** development environment complete — features in progress.

---

## ✨ Planned features

- **Hosts** sign up, create rooms, and get a shareable room code / QR code
- **Audience** joins anonymously with the code
- **Live Q&A** — post questions, upvote, top questions rise automatically
- **Live polls** — multiple-choice & word-cloud, results animate in real time
- **Moderation** — hide, pin, or mark questions as answered
- **Session summary** — top questions, poll results, participation stats

## 🛠 Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4, React Router, Zustand, Axios |
| Real-time | Socket.io (server + client) |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas, Mongoose |
| Security | JWT (httpOnly cookies), bcryptjs, Helmet, CORS, express-rate-limit, Zod |

## 📁 Project structure

```
pulseroom/
├── client/                 # React app (Vite)
│   └── src/
│       ├── pages/          # One component per route
│       ├── components/     # Reusable UI pieces
│       ├── layouts/        # Shared page wrappers
│       ├── services/       # api.js (Axios) · socket.js (Socket.io client)
│       ├── store/          # Zustand stores
│       ├── hooks/          # Custom React hooks
│       ├── utils/          # Small helpers
│       └── router.jsx      # URL → page map
│
└── server/                 # Express + Socket.io API
    └── src/
        ├── config/         # env.js (validated settings) · db.js (MongoDB)
        ├── routes/         # URL → controller
        ├── controllers/    # Request / response handling
        ├── services/       # Business logic
        ├── models/         # Mongoose schemas
        ├── middleware/     # Errors, 404, rate limiting
        ├── validators/     # Zod request schemas
        ├── sockets/        # Socket.io event handlers
        ├── app.js          # Express app + middleware
        └── server.js       # Starts HTTP + Socket.io server
```

## 🚀 Getting started

### Prerequisites
- [Node.js](https://nodejs.org/) (current LTS)
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster

### 1. Clone and install
```bash
git clone https://github.com/harshitaallavarapu/pulseroom.git
cd pulseroom

cd server && npm install
cd ../client && npm install
```

### 2. Configure environment variables
Copy the template and fill in your own values:
```bash
cd server
cp .env.example .env
```

| Variable | Description |
|---|---|
| `PORT` | API port (default `5000`) |
| `NODE_ENV` | `development` or `production` |
| `MONGODB_URI` | MongoDB Atlas connection string ending in `/pulseroom` |
| `CLIENT_URL` | Frontend URL allowed by CORS (`http://localhost:5173`) |
| `JWT_SECRET` | Long random string — generate with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| `JWT_EXPIRES_IN` | Login session length, e.g. `7d` |

> In Atlas → **Network Access**, allow your current IP address.

### 3. Run (two terminals)
```bash
# Terminal 1 — backend
cd server
npm run dev     # http://localhost:5000

# Terminal 2 — frontend
cd client
npm run dev     # http://localhost:5173
```

Open **http://localhost:5173** — the home page should show **API ✅** and **Socket ✅**.

## 🔌 API & socket events (so far)

| Type | Name | Description |
|---|---|---|
| REST | `GET /api/health` | Server health check |
| REST | `POST /api/auth/register` | Create a host account and log in (sets httpOnly cookie) |
| REST | `POST /api/auth/login` | Log in with email + password (sets httpOnly cookie) |
| REST | `POST /api/auth/logout` | Log out (clears the cookie) |
| REST | `GET /api/auth/me` | 🔒 Return the logged-in host |
| REST | `POST /api/rooms` | 🔒 Create a room (server generates a unique 6-character code) |
| REST | `GET /api/rooms` | 🔒 List the logged-in host's rooms, newest first |
| REST | `PATCH /api/rooms/:id/end` | 🔒 End a live room (owner only) |
| REST | `DELETE /api/rooms/:id` | 🔒 Delete a room (owner only) |
| REST | `GET /api/rooms/:id/questions` | 🔒 All questions in a room, including hidden (owner only) |
| REST | `PATCH /api/rooms/:id/questions/:questionId` | 🔒 Moderate a question: `{ status: visible/answered/hidden, pinned }` — broadcast live (owner only) |
| REST | `GET /api/join/:code` | 🌍 Public: look up a room by code (title, status, host name only) |
| Socket (client → server) | `room:join` | Join a **live** room by code, e.g. `"X4TXXB"` — checked against MongoDB, case-insensitive (with acknowledgement) |
| Socket (server → client) | `room:presence` | Live participant count for a room |
| Socket (client → server) | `question:new` | Ask a question `{ text }` — validated, max 3 per minute per connection (with acknowledgement) |
| Socket (client → server) | `question:vote` | Toggle an upvote `{ questionId }` — one vote per participant, atomic (with acknowledgement) |
| Socket (server → client) | `question:created` | A new question was asked in the room |
| Socket (server → client) | `question:updated` | A question's votes, status or pin changed |
| Socket (server → client) | `room:ended` | The host ended the session — every phone shows "This session has ended" |
## 📜 Scripts

| Folder | Command | Purpose |
|---|---|---|
| `server` | `npm run dev` | Start API with auto-restart |
| `server` | `npm start` | Start API (production) |
| `client` | `npm run dev` | Start React dev server |
| `client` | `npm run build` | Production build |
| `client` | `npm run lint` | Check code with ESLint |

---

Built by [Harshita Allavarapu](https://github.com/harshitaallavarapu) as a full-stack portfolio project.