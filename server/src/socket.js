import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

let io = null;

/**
 * Rooms used:
 *   user:<id>   → personal channel for a single user
 *   role:admin  → all admins
 *   role:volunteer → all volunteers (new-disaster broadcasts)
 */
export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_URL || '*', credentials: true },
  });

  // Authenticate the socket handshake using the same JWT as the REST API.
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('No token'));
    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const { id, role } = socket.user;
    socket.join(`user:${id}`);
    socket.join(`role:${role}`);

    // Volunteers can broadcast live location while en-route.
    socket.on('volunteer:location', (coords) => {
      io.to('role:admin').emit('volunteer:location', { volunteerId: id, ...coords });
    });

    socket.on('disconnect', () => {});
  });

  return io;
}

export function getIo() {
  if (!io) throw new Error('Socket.io not initialised');
  return io;
}

// Convenience emitters used by controllers
export const emitToUser = (userId, event, payload) =>
  io?.to(`user:${userId}`).emit(event, payload);
export const emitToRole = (role, event, payload) =>
  io?.to(`role:${role}`).emit(event, payload);
