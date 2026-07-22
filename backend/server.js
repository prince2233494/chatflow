const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const { readDB, writeDB } = require('./db');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

const PORT = process.env.PORT || 5000;

// Track who's online per room: { room: Set(usernames) }
const onlineUsers = {};

// ---- REST endpoint: fetch message history for a room ----
app.get('/api/messages/:room', (req, res) => {
  const db = readDB();
  const roomMessages = db.messages.filter(m => m.room === req.params.room);
  res.json(roomMessages);
});

app.get('/', (req, res) => {
  res.send('ChatFlow real-time server is running');
});

// ---- Socket.io real-time logic ----
io.on('connection', (socket) => {
  let currentRoom = null;
  let currentUser = null;

  socket.on('join_room', ({ room, username }) => {
    currentRoom = room;
    currentUser = username;
    socket.join(room);

    if (!onlineUsers[room]) onlineUsers[room] = new Set();
    onlineUsers[room].add(username);

    // send existing history to the joining user
    const db = readDB();
    const history = db.messages.filter(m => m.room === room);
    socket.emit('message_history', history);

    // notify everyone in the room
    io.to(room).emit('system_message', `${username} joined the chat`);
    io.to(room).emit('online_users', Array.from(onlineUsers[room]));
  });

  socket.on('send_message', ({ room, user, text }) => {
    const db = readDB();
    const newMessage = {
      id: 'm' + Date.now(),
      room,
      user,
      text,
      timestamp: new Date().toISOString()
    };
    db.messages.push(newMessage);
    writeDB(db);

    io.to(room).emit('receive_message', newMessage);
  });

  socket.on('typing', ({ room, username }) => {
    socket.to(room).emit('user_typing', username);
  });

  socket.on('stop_typing', ({ room }) => {
    socket.to(room).emit('user_stop_typing');
  });

  socket.on('disconnect', () => {
    if (currentRoom && currentUser && onlineUsers[currentRoom]) {
      onlineUsers[currentRoom].delete(currentUser);
      io.to(currentRoom).emit('system_message', `${currentUser} left the chat`);
      io.to(currentRoom).emit('online_users', Array.from(onlineUsers[currentRoom]));
    }
  });
});

server.listen(PORT, () => {
  console.log(`ChatFlow server running on http://localhost:${PORT}`);
});
