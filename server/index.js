require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/webgamechill';
mongoose.connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Socket.io Setup
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all origins for dev simplicity
    methods: ["GET", "POST"]
  }
});

// Game State (In-memory for simplicity, or use DB)
let rooms = {};

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join a room (co-op mode)
  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.id} joined room ${roomId}`);
    
    if (!rooms[roomId]) {
      rooms[roomId] = { orders: [], ingredients: [] };
    }
    // Send current state to new user
    socket.emit('init_state', rooms[roomId]);
  });

  // Handle Drag & Drop actions (Syncing ingredients)
  socket.on('action_drop', ({ roomId, ingredient, target }) => {
    // Broadcast to others in the room
    socket.to(roomId).emit('update_action', { ingredient, target });
  });

  // Chat/Message Board
  socket.on('send_message', (data) => {
    io.emit('receive_message', data); // Broadcast to everyone (Global chat)
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Basic Routes
app.get('/', (req, res) => {
  res.send('WebGameChill Server is running');
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
