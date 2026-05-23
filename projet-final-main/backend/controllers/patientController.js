// controllers/patientController.js
const pool = require('../config/db');

// ─── GET /api/patients ─────────────────────────────────────
// Renvoie uniquement les patients du médecin connecté
const getPatients = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, nom, prenom, date_nais, sexe, derniere_visite, created_at
       FROM patient
       WHERE medecin_id = ?
       ORDER BY nom, prenom`,
      [req.doctor.id]
    );
    res.json(rows);
  } catch (err) {
    console.error('getPatients error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// ─── GET /api/patients/:id ─────────────────────────────────
const getPatientById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM patient WHERE id = ? AND medecin_id = ?',
      [req.params.id, req.doctor.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ error: 'Patient non trouvé.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// ─── POST /api/patients ────────────────────────────────────
const createPatient = async (req, res) => {
  const { nom, prenom, date_naissance, sexe } = req.body;

  if (!nom || !prenom) {
    return res.status(400).json({ error: 'Nom et prénom sont requis.' });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO patient (nom, prenom, date_naissance, sexe, derniere_visite, medecin_id)
       VALUES (?, ?, ?, ?, CURDATE(), ?)`,
      [nom, prenom, date_naissance || null, sexe || 'm', req.doctor.id]
    );

    const [rows] = await pool.query('SELECT * FROM patient WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('createPatient error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// ─── PUT /api/patients/:id ─────────────────────────────────
const updatePatient = async (req, res) => {
  const { nom, prenom, date_naissance, sexe } = req.body;

  try {
    const [check] = await pool.query(
      'SELECT id FROM patient WHERE id = ? AND medecin_id = ?',
      [req.params.id, req.doctor.id]
    );
    if (check.length === 0)
      return res.status(404).json({ error: 'Patient non trouvé.' });

    await pool.query(
      `UPDATE patient SET nom = ?, prenom = ?, date_naissance = ?, sexe = ?
       WHERE id = ?`,
      [nom, prenom, date_naissance || null, sexe || 'm', req.params.id]
    );

    const [rows] = await pool.query('SELECT * FROM patient WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    console.error('updatePatient error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// ─── PATCH /api/patients/:id/last-visit ───────────────────
const updateLastVisit = async (req, res) => {
  try {
    await pool.query(
      'UPDATE patient SET derniere_visite = CURDATE() WHERE id = ? AND medecin_id = ?',
      [req.params.id, req.doctor.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// ─── DELETE /api/patients/:id ──────────────────────────────
const deletePatient = async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM patient WHERE id = ? AND medecin_id = ?',
      [req.params.id, req.doctor.id]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ error: 'Patient non trouvé.' });
    res.json({ success: true });
  } catch (err) {
    console.error('deletePatient error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

module.exports = {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  updateLastVisit,
  deletePatient,
};
