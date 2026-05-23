const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
require('dotenv').config();

// POST /api/auth/register
const register = async (req, res) => {
  const { nom, prenom, email, password } = req.body;

  if (!nom || !email || !password) {
    return res.status(400).json({ error: 'Nom, email et mot de passe sont requis.' });
  }

  try {
    const [existing] = await pool.query(
      'SELECT id FROM medecins WHERE email = ?', [email]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Cet email est déjà utilisé.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      `INSERT INTO medecins (nom, prenom, email, password)
       VALUES (?, ?, ?, ?)`,
      [nom, prenom || '', email, hashedPassword]
    );

    const newMedecin = { id: result.insertId, nom, prenom: prenom || '', email };

    const token = jwt.sign(
      { id: newMedecin.id, email: newMedecin.email, nom: `${newMedecin.prenom} ${newMedecin.nom}` },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.status(201).json({ token, medecin: newMedecin });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT * FROM medecins WHERE email = ?', [email]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Identifiants incorrects.' });
    }

    const medecin = rows[0];
    const passwordMatch = await bcrypt.compare(password, medecin.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Identifiants incorrects.' });
    }

    const token = jwt.sign(
      { id: medecin.id, email: medecin.email, nom: `${medecin.prenom} ${medecin.nom}` },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    const { password: _, ...medecinSafe } = medecin;
    res.json({ token, medecin: medecinSafe });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, nom, prenom, email, created_at FROM medecins WHERE id = ?',
      [req.medecin.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Médecin introuvable.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

module.exports = { register, login, getMe };
