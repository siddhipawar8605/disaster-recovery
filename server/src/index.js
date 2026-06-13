import express from 'express';
import http from 'http';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import { assertDbConnection } from './config/db.js';
import { initSocket } from './socket.js';

import authRoutes from './routes/auth.js';
import requestRoutes from './routes/requests.js';
import assignmentRoutes from './routes/assignments.js';
import adminRoutes from './routes/admin.js';
import aiRoutes from './routes/ai.js';
import notificationRoutes from './routes/notifications.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const server = http.createServer(app);

// ── Middleware ────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images
const uploadDir = process.env.UPLOAD_DIR || 'uploads';
app.use('/uploads', express.static(path.resolve(uploadDir)));

// ── Routes ────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'DisasterConnect' }));
app.use('/api/auth', authRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/notifications', notificationRoutes);

// 404 + error handler
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

// ── Boot ──────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
initSocket(server);

assertDbConnection()
  .then(() => {
    server.listen(PORT, () => console.log(`🚀 DisasterConnect API on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('✗ Failed to connect to MySQL:', err.message);
    process.exit(1);
  });
