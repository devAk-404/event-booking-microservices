import { Server } from 'socket.io';
import { JwtUtil } from '../utils/jwt';
import http from 'http';

export let io: Server;

export function initializeSocket(httpServer: http.Server) {
  io = new Server(httpServer, {
    cors: {
      origin: '*',
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Unauthorized'));
      }

      const payload = JwtUtil.verifyToken(token);

      socket.data.userId = payload.userId;

      socket.data.organizationId = payload.organizationId;

      socket.data.role = payload.role;

      next();
    } catch (error) {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const { userId, organizationId, role } = socket.data;

    /**
     * Organization room
     */
    socket.join(`org:${organizationId}`);

    /**
     * User private room
     */
    socket.join(`user:${userId}`);

    /**
     * Role room
     */
    socket.join(`role:${role}:${organizationId}`);

    console.log(`User ${userId} joined org:${organizationId}`);

    console.log(`Joined room user:${userId}`);

    console.log(`Joined room role:${role}:${organizationId}`);

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${userId}`);
    });
  });
}
