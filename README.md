# ChatFlow — Real-Time Chat App

A complete full stack real-time chat application using WebSockets.

## Tech stack (maps to 4 core subjects)
1. **Frontend** — HTML5, CSS3, vanilla JavaScript (`frontend/`)
2. **Backend / Server** — Node.js + Express (`backend/server.js`)
3. **Database** — JSON file-based message store (`backend/data/db.json`), persists chat history
4. **Real-time communication** — Socket.io (WebSockets) for instant messaging, typing indicators, and online presence

## How to run

### 1. Backend
```
cd backend
npm install
npm start
```
Runs on `http://localhost:5000`

### 2. Frontend
Open `frontend/index.html` in your browser
(open it in two different browser tabs/windows to test real-time chat between two "users")

### 3. Use it
- Enter any name and a room name (e.g. "general") and click Join Chat
- Open the same page in another tab, join the same room with a different name
- Messages appear instantly in both tabs
- See who's online and typing indicators in real time

## Features
- Real-time messaging via WebSockets (Socket.io)
- Multiple chat rooms — just type a different room name to join a different room
- Message history persisted to a database and loaded when you join
- Live online user count per room
- "User is typing..." indicator
- Join/leave system notifications

## Project structure
```
chatflow/
├── backend/
│   ├── server.js       # Express + Socket.io server, real-time event handlers
│   ├── db.js            # simple JSON-file DB helper
│   ├── package.json
│   └── data/db.json      # "database" — persisted chat messages
└── frontend/
    ├── index.html
    ├── style.css
    └── app.js            # Socket.io client logic
```

## Notes for submission
- Push this whole folder to a GitHub repo and submit that repo link.
- For a live demo link: deploy the backend on Render/Railway (Socket.io works fine there) and the frontend on Vercel/Netlify — just update `SERVER_URL` in `app.js` to your deployed backend URL.
- This demonstrates: frontend, backend, database, and real-time communication — a strong second project alongside a REST CRUD app.
