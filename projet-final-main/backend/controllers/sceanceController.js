// controllers/sceanceController.js
const pool = require('../config/db');

// ─── GET /api/sessions?patient_id=xxx ─────────────────────
// Historique des séances (toutes ou par patient)
const getSessions = async (req, res) => {
  const { patient_id } = req.query;

  try {
    let query = `
      SELECT s.id, s.duree_sceance, s.historique_params, s.created_at,
             p.id AS patient_id, p.nom AS patient_nom, p.prenom AS patient_prenom,
             rv.date_rdv, rv.heure
      FROM sceance s
      JOIN patient p ON s.patient_id = p.id
      LEFT JOIN rendez_vous rv ON s.rendez_vous_id = rv.id
      WHERE s.medecin_id = ?
    `;
    const params = [req.doctor.id];

    if (patient_id) {
      query += ' AND s.patient_id = ?';
      params.push(patient_id);
    }

    query += ' ORDER BY s.created_at DESC';

    const [rows] = await pool.query(query, params);

    // Désérialiser historique_params si présent
    const sessions = rows.map(r => ({
      ...r,
      historique_params: r.historique_params
        ? JSON.parse(r.historique_params)
        : null,
    }));

    res.json(sessions);
  } catch (err) {
    console.error('getSessions error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// ─── GET /api/sessions/:id ─────────────────────────────────
const getSessionById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.*, p.nom AS patient_nom, p.prenom AS patient_prenom
       FROM sceance s
       JOIN patient p ON s.patient_id = p.id
       WHERE s.id = ? AND s.medecin_id = ?`,
      [req.params.id, req.doctor.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ error: 'Séance non trouvée.' });

    const session = {
      ...rows[0],
      historique_params: rows[0].historique_params
        ? JSON.parse(rows[0].historique_params)
        : null,
    };
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// ─── POST /api/sessions ────────────────────────────────────
// Enregistrer une nouvelle séance après une session BLE
const createSession = async (req, res) => {
  const { patient_id, rendez_vous_id, duree_sceance, historique_params } = req.body;

  if (!patient_id) {
    return res.status(400).json({ error: 'patient_id est requis.' });
  }

  try {
    // Vérifier patient
    const [patCheck] = await pool.query(
      'SELECT id FROM patient WHERE id = ? AND medecin_id = ?',
      [patient_id, req.doctor.id]
    );
    if (patCheck.length === 0)
      return res.status(404).json({ error: 'Patient non trouvé.' });

    const paramsJson = historique_params
      ? JSON.stringify(historique_params)
      : null;

    const [result] = await pool.query(
      `INSERT INTO sceance (patient_id, medecin_id, rendez_vous_id, duree_sceance, historique_params)
       VALUES (?, ?, ?, ?, ?)`,
      [patient_id, req.doctor.id, rendez_vous_id || null, duree_sceance || null, paramsJson]
    );

    // Mettre à jour la dernière visite du patient
    await pool.query(
      'UPDATE patient SET derniere_visite = CURDATE() WHERE id = ?',
      [patient_id]
    );

    // Si lié à un RDV, le marquer comme complété
    if (rendez_vous_id) {
      await pool.query(
        "UPDATE rendez_vous SET statut = 'completed' WHERE id = ?",
        [rendez_vous_id]
      );
    }

    const [rows] = await pool.query('SELECT * FROM sceance WHERE id = ?', [result.insertId]);
    const session = {
      ...rows[0],
      historique_params: rows[0].historique_params
        ? JSON.parse(rows[0].historique_params)
        : null,
    };

    res.status(201).json(session);
  } catch (err) {
    console.error('createSession error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// ─── DELETE /api/sessions/:id ──────────────────────────────
const deleteSession = async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM sceance WHERE id = ? AND medecin_id = ?',
      [req.params.id, req.doctor.id]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ error: 'Séance non trouvée.' });
    res.json({ success: true });
  } catch (err) {
    console.error('deleteSession error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

module.exports = { getSessions, getSessionById, createSession, deleteSession };
