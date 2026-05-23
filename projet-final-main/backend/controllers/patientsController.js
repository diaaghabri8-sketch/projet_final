const { pool } = require('../config/db');
const fs = require('fs');
const path = require('path');

// GET /api/patients
const getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM patients WHERE medecin_id = ? ORDER BY nom, prenom`,
      [req.medecin.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// GET /api/patients/:id
const getOne = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM patients WHERE id = ? AND medecin_id = ?`,
      [req.params.id, req.medecin.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Patient introuvable.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// POST /api/patients
const create = async (req, res) => {
  const { nom, prenom, date_nais, sexe } = req.body;
  if (!nom || !prenom) return res.status(400).json({ error: 'Nom et prénom requis.' });
  try {
    const [result] = await pool.query(
      `INSERT INTO patients (medecin_id, nom, prenom, date_nais, sexe, derniere_visite)
       VALUES (?, ?, ?, ?, ?, CURDATE())`,
      [req.medecin.id, nom, prenom, date_nais || null, sexe || 'm']
    );

    // Create patient folder
    try {
      const folderName = `${nom}_${prenom}`.replace(/[^a-z0-9_-]/gi, '_');
      const patientDir = path.join(__dirname, '..', 'patients_data', folderName);
      if (!fs.existsSync(patientDir)) {
        fs.mkdirSync(patientDir, { recursive: true });
      }
    } catch (err) {
      console.error('Erreur creation dossier patient:', err);
    }

    const [newRow] = await pool.query('SELECT * FROM patients WHERE id = ?', [result.insertId]);
    res.status(201).json(newRow[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// PUT /api/patients/:id
const update = async (req, res) => {
  const { nom, prenom, date_nais, sexe } = req.body;
  try {
    const [check] = await pool.query(
      'SELECT id FROM patients WHERE id = ? AND medecin_id = ?',
      [req.params.id, req.medecin.id]
    );
    if (check.length === 0) return res.status(404).json({ error: 'Patient introuvable.' });

    await pool.query(
      `UPDATE patients SET nom=?, prenom=?, date_nais=?, sexe=?
       WHERE id = ?`,
      [nom, prenom, date_nais || null, sexe || 'm', req.params.id]
    );
    const [updated] = await pool.query('SELECT * FROM patients WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// DELETE /api/patients/:id
const remove = async (req, res) => {
  try {
    const [check] = await pool.query(
      'SELECT id FROM patients WHERE id = ? AND medecin_id = ?',
      [req.params.id, req.medecin.id]
    );
    if (check.length === 0) return res.status(404).json({ error: 'Patient introuvable.' });
    await pool.query('DELETE FROM patients WHERE id = ?', [req.params.id]);
    res.json({ message: 'Patient supprimé.' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// PATCH /api/patients/:id/last-visit
const updateLastVisit = async (req, res) => {
  try {
    await pool.query(
      'UPDATE patients SET derniere_visite = CURDATE() WHERE id = ? AND medecin_id = ?',
      [req.params.id, req.medecin.id]
    );
    res.json({ message: 'Dernière visite mise à jour.' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

module.exports = { getAll, getOne, create, update, remove, updateLastVisit };
