import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import playerRoutes from './routes/playerRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Serve player portrait photos statically
app.use('/photos', express.static(path.resolve(__dirname, '../../client/public/photos')));

// API Routes
app.use('/api/players', playerRoutes);
app.use('/api/leaderboards', leaderboardRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'CricketIQ Analytics Platform API', timestamp: new Date() });
});

export default app;
