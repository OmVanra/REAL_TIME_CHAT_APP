require('dotenv').config();
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const express   = require('express');
const http      = require('http');
const cors      = require('cors');
const mongoose  = require('mongoose');
const { Server } = require('socket.io');
const jwt       = require('jsonwebtoken');
const User      = require('./models/User');
const Message   = require('./models/Message');

const app    = express();
const server = http.createServer(app);

const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:5174'
].filter(Boolean);

const io = new Server(server, {
  cors: { origin: allowedOrigins, methods: ['GET', 'POST'] },
});

// ── Middleware ──────────────────────────────────────────────
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// ── REST Routes ─────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));

// GET /api/messages/:room — fetch last 50 messages
app.get('/api/messages/:room', async (req, res) => {
  const msgs = await Message.find({ room: req.params.room })
    .populate('sender', 'username avatar')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.json(msgs.reverse());
});

// ── Socket.io ───────────────────────────────────────────────
// Map: socketId → { userId, username }
const onlineUsers = new Map();

io.use(async (socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('Authentication error'));
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = await User.findById(decoded.id).select('-password');
    next();
  } catch {
    next(new Error('Authentication error'));
  }
});

io.on('connection', async (socket) => {
  const user = socket.user;
  onlineUsers.set(socket.id, { userId: user._id.toString(), username: user.username });

  // Mark online in DB
  await User.findByIdAndUpdate(user._id, { isOnline: true });

  // Broadcast updated online list
  io.emit('online_users', [...onlineUsers.values()]);

  // Join a room — leave all previous rooms first to prevent message bleed
  socket.on('join_room', (room) => {
    // socket.rooms always includes the socket's own id, skip that
    socket.rooms.forEach(r => { if (r !== socket.id) socket.leave(r); });
    socket.join(room);
    socket.currentRoom = room;
  });

  // Handle new message
  socket.on('send_message', async ({ room, content, type = 'text' }) => {
    const msg = await Message.create({ sender: user._id, room, content, type });
    await msg.populate('sender', 'username avatar');
    io.to(room).emit('new_message', msg);
  });

  // Typing indicator
  socket.on('typing',      ({ room }) => socket.to(room).emit('user_typing',      { username: user.username }));
  socket.on('stop_typing', ({ room }) => socket.to(room).emit('user_stop_typing', { username: user.username }));

  // Disconnect
  socket.on('disconnect', async () => {
    onlineUsers.delete(socket.id);
    await User.findByIdAndUpdate(user._id, { isOnline: false, lastSeen: new Date() });
    io.emit('online_users', [...onlineUsers.values()]);
  });
});

// ── DB + Start ───────────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    server.listen(process.env.PORT || 5000, () =>
      console.log(`Server running on port ${process.env.PORT}`));
  })
  .catch(console.error);