const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { testConnection } = require('./config/db');

// Routes
const authRoutes       = require('./routes/auth');
const patientsRoutes   = require('./routes/patients');
const rendezVousRoutes = require('./routes/rendezVous');
const seancesRoutes    = require('./routes/seances');

const app = express();

// ── Middlewares ──────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' })); // 10mb pour les données ECG/BLE
app.use(express.urlencoded({ extended: true }));

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth',        authRoutes);
app.use('/api/patients',    patientsRoutes);
app.use('/api/rendez-vous', rendezVousRoutes);
app.use('/api/seances',     seancesRoutes);

// ── Health check ──────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'MediLib API en ligne',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// ── 404 handler ───────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route introuvable : ${req.method} ${req.path}` });
});

// ── Error handler ─────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Erreur non gérée:', err);
  res.status(500).json({ error: 'Erreur interne du serveur.' });
});

// ── Démarrage ─────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const start = async () => {
  await testConnection();
  app.listen(PORT, () => {
    console.log('');
    console.log('╔══════════════════════════════════════╗');
    console.log('║   🏥  MediLib Backend API v1.0.0     ║');
    console.log(`║   🚀  http://localhost:${PORT}          ║`);
    console.log('╚══════════════════════════════════════╝');
    console.log('');
    console.log('Endpoints disponibles :');
    console.log('  POST   /api/auth/register');
    console.log('  POST   /api/auth/login');
    console.log('  GET    /api/auth/me');
    console.log('  GET    /api/patients');
    console.log('  GET    /api/rendez-vous');
    console.log('  GET    /api/seances');
    console.log('  GET    /api/health');
    console.log('');
  });
};

start();
