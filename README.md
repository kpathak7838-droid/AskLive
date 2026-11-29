# AskLive — Real-Time Seminar Q&A & Live Polling Platform

AskLive is a full-stack MERN + Socket.io web application designed to turn seminars, lectures, and workshops into interactive two-way conversations. Hosts can launch live seminar rooms with unique codes, moderate audience questions, and run real-time multi-option polls, while participants can ask questions (including anonymously), upvote top queries, and vote in live polls.

---

## Key Features

- **Role-Based Authentication & Security:** JWT access & refresh token authentication with `bcrypt` password hashing and role-based access control (`audience`, `host`, `admin`).
- **Instant Seminar Rooms:** Create rooms with unique join codes (e.g., `#AI2026`) and one-click invite link sharing.
- **Real-Time Live Q&A (Socket.io):** Post questions publicly or anonymously, upvote popular questions, filter/search queries (`Popular`, `Recent`, `Unanswered`), and mark questions as answered.
- **Live Interactive Polls:** Hosts can create multi-option polls with instant animated percentage progress bars and real-time vote counts.
- **Engagement Analytics & Keyword Trends:** MongoDB aggregation pipeline tracking total questions, answered count, total upvotes, active polls, and top trending Q&A keywords.
- **Dark & Light Mode UI:** Responsive split-screen auth and dashboard interface with persistent theme switching and SweetAlert2 notifications.

---

## Tech Stack

- **Frontend:** React (Vite), React Router, Context API, Socket.io Client, SweetAlert2, Custom CSS3
- **Backend:** Node.js, Express.js, Socket.io, JSON Web Tokens (JWT), bcrypt
- **Database:** MongoDB Atlas & Mongoose ODM

---

## Project Structure

```text
AskLive/
├── backend/
│   ├── config/          # MongoDB connection setup
│   ├── controllers/     # Auth, Event, Question, and Poll logic
│   ├── middleware/      # JWT verification & role authorization
│   ├── models/          # Mongoose schemas (User, Event, Question, Poll)
│   ├── routes/          # Express REST API endpoints
│   └── server.js        # Express + Socket.io server entry point
└── frontend/
    ├── src/
    │   ├── context/     # AuthContext (JWT refresh + Dark/Light theme)
    │   ├── pages/       # Login, Register, Dashboard, EventRoom
    │   └── utils/       # SweetAlert2 toast & modal helpers
    └── vite.config.js
