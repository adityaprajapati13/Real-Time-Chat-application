const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});


app.use(cors());

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('joinRoom', ({ username, room }) => {
    socket.join(room);
    socket.username = username;
    socket.room = room;
    io.to(room).emit('message', { user: 'System', text: `${username} has joined the room!` });
  });

  socket.on('sendMessage', (message) => {
    io.to(socket.room).emit('message', { user: socket.username, text: message });
  });

  socket.on('disconnect', () => {
    if (socket.room) {
      io.to(socket.room).emit('message', { user: 'System', text: `${socket.username} has left the room.` });
    }
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));