import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'node:path';
import pool from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import asistenciaRoutes from './routes/asistenciaRoutes.js';
import catalogosRoutes from './routes/catalogosRoutes.js';
import categoriasRoutes from './routes/categoriasRoutes.js';
import clubesRoutes from './routes/clubesRoutes.js';
import cuotasRoutes from './routes/cuotasRoutes.js';
import equiposRoutes from './routes/equiposRoutes.js';
import importExportRoutes from './routes/importExportRoutes.js';
import personasRoutes from './routes/personasRoutes.js';
import planillaRoutes from './routes/planillaRoutes.js';
import subcomisionRoutes from './routes/subcomisionRoutes.js';
import systemRoutes from './routes/systemRoutes.js';
import torneosRoutes from './routes/torneosRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { errorHandler } from './middlewares/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Static team crests
app.use('/api/escudos', express.static(path.resolve('uploads/escudos')));

// Healthcheck
app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, service: 'atsc-backend', db: 'connected' });
  } catch (err) {
    next(err);
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/system', systemRoutes);
app.use('/api/clubes', clubesRoutes);
app.use('/api/equipos', equiposRoutes);
app.use('/api/catalogos', catalogosRoutes);
app.use('/api/personas', personasRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/torneos', torneosRoutes);
app.use('/api/planilla', planillaRoutes);
app.use('/api/asistencia', asistenciaRoutes);
app.use('/api/cuotas', cuotasRoutes);
app.use('/api/subcomision', subcomisionRoutes);
app.use('/api/tools', importExportRoutes);

// Basic route
app.get('/', (req, res) => {
  res.send('ATSC Backend API is running');
});

// Error Handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
