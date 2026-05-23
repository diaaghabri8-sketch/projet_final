// src/db.js  – API client (remplace localStorage)
// Toutes les fonctions retournent des Promises

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// ─── Helpers ───────────────────────────────────────────────

const getToken = () => localStorage.getItem('medilib_token');

const headers = () => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
});

const apiFetch = async (path, options = {}) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: headers(),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || `Erreur HTTP ${res.status}`);
  }

  return data;
};

// ─── INIT (no-op – plus besoin d'initialiser localStorage) ─
export const initDB = () => {};

// ══════════════════════════════════════════════════════════
//  AUTH
// ══════════════════════════════════════════════════════════

export const registerDoctor = async (name, email, password) => {
  // name = "Dr. Dupont"  → on split en nom/prenom
  const parts  = name.trim().split(' ');
  const prenom = parts[0] || name;
  const nom    = parts.slice(1).join(' ') || name;

  const data = await apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ nom, prenom, email, mot_de_passe: password }),
  });

  localStorage.setItem('medilib_token', data.token);
  return _normalizeDoctor(data.doctor);
};

export const loginDoctor = async (email, password) => {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, mot_de_passe: password }),
  });

  localStorage.setItem('medilib_token', data.token);
  return _normalizeDoctor(data.doctor);
};

export const logoutDoctor = () => {
  localStorage.removeItem('medilib_token');
};

// Normalise le format médecin pour le frontend
const _normalizeDoctor = (doc) => ({
  id:    doc.id,
  name:  `${doc.prenom} ${doc.nom}`,
  email: doc.email,
});

// ══════════════════════════════════════════════════════════
//  PATIENTS
// ══════════════════════════════════════════════════════════

export const getPatients = async () => {
  const rows = await apiFetch('/patients');
  return rows.map(_normalizePatient);
};

export const addPatient = async ({ firstName, lastName, dob, sex }) => {
  const row = await apiFetch('/patients', {
    method: 'POST',
    body: JSON.stringify({
      nom:            lastName,
      prenom:         firstName,
      date_naissance: dob   || null,
      sexe:           sex   || 'm',
    }),
  });
  return _normalizePatient(row);
};

export const updatePatient = async (id, { firstName, lastName, dob, sex }) => {
  const row = await apiFetch(`/patients/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      nom:            lastName,
      prenom:         firstName,
      date_naissance: dob  || null,
      sexe:           sex  || 'm',
    }),
  });
  return _normalizePatient(row);
};

export const updateLastVisit = async (id) => {
  await apiFetch(`/patients/${id}/last-visit`, { method: 'PATCH' });
};

export const deletePatient = async (id) => {
  await apiFetch(`/patients/${id}`, { method: 'DELETE' });
};

// Normalise patient API → format attendu par le frontend
const _normalizePatient = (p) => ({
  id:        p.id,
  firstName: p.prenom,
  lastName:  p.nom,
  dob:       p.date_naissance ? p.date_naissance.split('T')[0] : '',
  sex:       p.sexe,
  lastVisit: p.derniere_visite ? p.derniere_visite.split('T')[0] : '',
});

// ══════════════════════════════════════════════════════════
//  RENDEZ-VOUS (APPOINTMENTS)
// ══════════════════════════════════════════════════════════

export const getAppointments = async () => {
  const rows = await apiFetch('/appointments');
  return rows.map(_normalizeAppointment);
};

export const addAppointment = async ({ patientId, date, time }) => {
  const row = await apiFetch('/appointments', {
    method: 'POST',
    body: JSON.stringify({
      patient_id: patientId,
      date_rdv:   date,
      heure:      time,
    }),
  });
  return _normalizeAppointment(row);
};

export const updateAppointmentStatus = async (id, statut) => {
  await apiFetch(`/appointments/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ statut }),
  });
};

export const deleteAppointment = async (id) => {
  await apiFetch(`/appointments/${id}`, { method: 'DELETE' });
};

const _normalizeAppointment = (a) => ({
  id:          a.id,
  patientId:   a.patient_id,
  patientName: `${a.patient_prenom} ${a.patient_nom}`,
  date:        a.date_rdv   ? a.date_rdv.split('T')[0] : '',
  time:        a.heure      ? a.heure.slice(0, 5)      : '',
  status:      a.statut,
});

// ══════════════════════════════════════════════════════════
//  SÉANCES (SESSIONS)
// ══════════════════════════════════════════════════════════

export const saveSession = async (patientId, sessionData) => {
  const row = await apiFetch('/sessions', {
    method: 'POST',
    body: JSON.stringify({
      patient_id:       patientId,
      rendez_vous_id:   sessionData.rendezVousId || null,
      duree_sceance:    sessionData.duration     || null,
      historique_params: sessionData,            // tout l'objet sérialisé
    }),
  });
  return _normalizeSession(row);
};

export const getPatientHistory = async (patientId) => {
  const rows = await apiFetch(`/sessions?patient_id=${patientId}`);
  return rows.map(_normalizeSession);
};

export const deleteSession = async (sessionId) => {
  await apiFetch(`/sessions/${sessionId}`, { method: 'DELETE' });
};

const _normalizeSession = (s) => ({
  id:        s.id,
  patientId: s.patient_id,
  date:      s.created_at,
  ...(s.historique_params || {}),   // réinjecte tous les champs ECG/bio
});
