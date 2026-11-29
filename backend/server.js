require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const questionRoutes = require('./routes/questionRoutes');
const pollRoutes = require('./routes/pollRoutes');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ['GET', 'POST', 'PATCH']
  }
});

connectDB();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// Make Socket.io accessible inside controllers via req.io
app.use((req, res, next) => {
  req.io = io;
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/polls', pollRoutes);

// Socket.io Room Events
io.on('connection', (socket) => {
  socket.on('join_event', (eventCode) => {
    socket.join(eventCode.toUpperCase());
  });

  socket.on('leave_event', (eventCode) => {
    socket.leave(eventCode.toUpperCase());
  });
});

// Centralised Error Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));