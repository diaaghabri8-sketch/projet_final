const { pool } = require('../config/db');

// GET /api/rendez-vous
const getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT rv.*,
              p.nom AS patient_nom, p.prenom AS patient_prenom
       FROM rendez_vous rv
       JOIN patients p ON rv.patient_id = p.id
       WHERE rv.medecin_id = ?
       ORDER BY rv.date_rdv DESC, rv.heure DESC`,
      [req.medecin.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// GET /api/rendez-vous/:id
const getOne = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT rv.*, p.nom AS patient_nom, p.prenom AS patient_prenom
       FROM rendez_vous rv
       JOIN patients p ON rv.patient_id = p.id
       WHERE rv.id = ? AND rv.medecin_id = ?`,
      [req.params.id, req.medecin.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Rendez-vous introuvable.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// POST /api/rendez-vous
const create = async (req, res) => {
  const { patient_id, date_rdv, heure, notes } = req.body;
  if (!patient_id || !date_rdv || !heure) {
    return res.status(400).json({ error: 'patient_id, date_rdv et heure sont requis.' });
  }
  try {
    const [pat] = await pool.query(
      'SELECT id FROM patients WHERE id = ? AND medecin_id = ?',
      [patient_id, req.medecin.id]
    );
    if (pat.length === 0) return res.status(404).json({ error: 'Patient introuvable.' });

    const [result] = await pool.query(
      `INSERT INTO rendez_vous (patient_id, medecin_id, date_rdv, heure, statut, notes)
       VALUES (?, ?, ?, ?, 'upcoming', ?)`,
      [patient_id, req.medecin.id, date_rdv, heure, notes || null]
    );
    const [newRow] = await pool.query(
      `SELECT rv.*, p.nom AS patient_nom, p.prenom AS patient_prenom
       FROM rendez_vous rv JOIN patients p ON rv.patient_id = p.id
       WHERE rv.id = ?`,
      [result.insertId]
    );
    res.status(201).json(newRow[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// PUT /api/rendez-vous/:id
const update = async (req, res) => {
  const { date_rdv, heure, statut, notes } = req.body;
  try {
    const [check] = await pool.query(
      'SELECT id FROM rendez_vous WHERE id = ? AND medecin_id = ?',
      [req.params.id, req.medecin.id]
    );
    if (check.length === 0) return res.status(404).json({ error: 'Rendez-vous introuvable.' });

    await pool.query(
      `UPDATE rendez_vous SET date_rdv=?, heure=?, statut=?, notes=? WHERE id=?`,
      [date_rdv, heure, statut || 'upcoming', notes || null, req.params.id]
    );
    const [updated] = await pool.query(
      `SELECT rv.*, p.nom AS patient_nom, p.prenom AS patient_prenom
       FROM rendez_vous rv JOIN patients p ON rv.patient_id = p.id WHERE rv.id = ?`,
      [req.params.id]
    );
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// DELETE /api/rendez-vous/:id
const remove = async (req, res) => {
  try {
    const [check] = await pool.query(
      'SELECT id FROM rendez_vous WHERE id = ? AND medecin_id = ?',
      [req.params.id, req.medecin.id]
    );
    if (check.length === 0) return res.status(404).json({ error: 'Rendez-vous introuvable.' });
    await pool.query('DELETE FROM rendez_vous WHERE id = ?', [req.params.id]);
    res.json({ message: 'Rendez-vous supprimé.' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// PATCH /api/rendez-vous/:id/statut
const updateStatut = async (req, res) => {
  const { statut } = req.body;
  const allowed = ['upcoming', 'completed', 'cancelled'];
  if (!allowed.includes(statut)) return res.status(400).json({ error: 'Statut invalide.' });
  try {
    await pool.query(
      'UPDATE rendez_vous SET statut=? WHERE id=? AND medecin_id=?',
      [statut, req.params.id, req.medecin.id]
    );
    res.json({ message: `Statut mis à jour : ${statut}` });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

module.exports = { getAll, getOne, create, update, remove, updateStatut };
