// CricketIQ Analytics Platform API Server
import dotenv from 'dotenv';
import app from './app.js';
import { initDb } from './config/db.js';
import { ensureAdminUserExists } from './models/userModel.js';
import { startJobWorker } from './workers/jobWorker.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    const dbMode = await initDb();
    console.log(`🚀 Database layer active in [${dbMode.toUpperCase()}] mode.`);
    await ensureAdminUserExists();

    // Start background job polling worker
    startJobWorker();

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`⚡ CricketIQ Backend API running on http://0.0.0.0:${PORT} (LAN: http://172.20.10.3:${PORT})`);
    });
  } catch (err) {
    console.error('💥 Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
