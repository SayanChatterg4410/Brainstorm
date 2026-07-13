import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import app from './app.js';
import connectDB from './config/db.js';
import { updateExamStatuses } from './controllers/examController.js';
import { autoSeed } from './utils/autoSeed.js';
import User from './models/User.js';
import { ROLES } from './config/constants.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

const ensureAdminExists = async () => {
  try {
    const existing = await User.findOne({ email: 'saheb@gmail.com' });
    if (!existing) {
      await User.create({
        firstName: 'Saheb',
        lastName: 'Admin',
        email: 'saheb@gmail.com',
        password: 'Saheb@123',
        role: ROLES.ADMIN,
        isEmailVerified: true,
      });
      console.log('Admin user (saheb@gmail.com) created successfully.');
    }
  } catch (error) {
    console.error('Error ensuring admin exists:', error.message);
  }
};

const startServer = async () => {
  await connectDB();
  await autoSeed();
  await ensureAdminExists();
};
startServer();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  },
});

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (token) {
    socket.userId = socket.handshake.auth.userId;
  }
  next();
});

io.on('connection', (socket) => {
  if (socket.userId) {
    socket.join(`user:${socket.userId}`);
  }

  socket.on('join-exam', (examId) => {
    socket.join(`exam:${examId}`);
  });

  socket.on('leave-exam', (examId) => {
    socket.leave(`exam:${examId}`);
  });

  socket.on('quiz-timer-sync', (data) => {
    socket.to(`exam:${data.examId}`).emit('timer-update', data);
  });

  socket.on('disconnect', () => {
    // Client disconnected
  });
});

app.set('io', io);

setInterval(updateExamStatuses, 60000);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});

export { io };
