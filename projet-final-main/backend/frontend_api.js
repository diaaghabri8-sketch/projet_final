// ============================================================
// src/api.js  — À placer dans votre frontend (remplace db.js)
// Toutes les fonctions communiquent avec le backend Express
// ============================================================

const BASE_URL = 'http://localhost:5000/api';

// ── Helpers ─────────────────────────────────────────────────
const getToken = () => localStorage.getItem('medilib_token');

const headers = () => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {})
});

const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erreur serveur');
  return data;
};

// ── AUTH ────────────────────────────────────────────────────
export const loginDoctor = async (email, password) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await handleResponse(res);
  localStorage.setItem('medilib_token', data.token);
  localStorage.setItem('medilib_medecin', JSON.stringify(data.medecin));
  return data.medecin;
};

export const registerDoctor = async (name, email, password) => {
  // name = "Dr. Dupont" → on split en prenom / nom
  const parts = name.trim().split(' ');
  const prenom = parts[0];
  const nom = parts.slice(1).join(' ') || prenom;

  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nom, prenom, email, password })
  });
  const data = await handleResponse(res);
  localStorage.setItem('medilib_token', data.token);
  localStorage.setItem('medilib_medecin', JSON.stringify(data.medecin));
  return data.medecin;
};

export const logoutDoctor = () => {
  localStorage.removeItem('medilib_token');
  localStorage.removeItem('medilib_medecin');
};

// ── PATIENTS ────────────────────────────────────────────────
export const getPatients = async () => {
  const res = await fetch(`${BASE_URL}/patients`, { headers: headers() });
  return handleResponse(res);
};

export const addPatient = async (patient) => {
  const res = await fetch(`${BASE_URL}/patients`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      nom: patient.lastName,
      prenom: patient.firstName,
      date_nais: patient.dob,
      sexe: patient.sex
    })
  });
  const data = await handleResponse(res);
  // Adapter le format retour pour compatibilité frontend
  return {
    id: data.id,
    firstName: data.prenom,
    lastName: data.nom,
    dob: data.date_nais,
    sex: data.sexe,
    lastVisit: data.derniere_visite
  };
};

export const updatePatient = async (id, updatedData) => {
  const res = await fetch(`${BASE_URL}/patients/${id}`, {
    method: 'PUT',
    headers: headers(),
    body: JSON.stringify({
      nom: updatedData.lastName,
      prenom: updatedData.firstName,
      date_nais: updatedData.dob,
      sexe: updatedData.sex
    })
  });
  return handleResponse(res);
};

export const deletePatient = async (id) => {
  const res = await fetch(`${BASE_URL}/patients/${id}`, {
    method: 'DELETE',
    headers: headers()
  });
  return handleResponse(res);
};

export const updateLastVisit = async (id) => {
  const res = await fetch(`${BASE_URL}/patients/${id}/last-visit`, {
    method: 'PATCH',
    headers: headers()
  });
  return handleResponse(res);
};

// ── RENDEZ-VOUS ─────────────────────────────────────────────
export const getAppointments = async () => {
  const res = await fetch(`${BASE_URL}/rendez-vous`, { headers: headers() });
  const data = await handleResponse(res);
  // Adapter format pour frontend
  return data.map(rv => ({
    id: rv.id,
    patientId: rv.patient_id,
    patientName: `${rv.patient_prenom} ${rv.patient_nom}`,
    date: rv.date_rdv,
    time: rv.heure,
    status: rv.statut
  }));
};

export const addAppointment = async (appt) => {
  const res = await fetch(`${BASE_URL}/rendez-vous`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      patient_id: appt.patientId,
      date_rdv: appt.date,
      heure: appt.time
    })
  });
  return handleResponse(res);
};

// ── SÉANCES ─────────────────────────────────────────────────
export const saveSession = async (patientId, sessionData) => {
  // Trouver le rendez-vous du jour pour ce patient
  const appointments = await getAppointments();
  const today = new Date().toISOString().split('T')[0];
  let rdv = appointments.find(a => a.patientId == patientId && a.date === today);

  // Si aucun RDV du jour, créer un RDV à la volée
  if (!rdv) {
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
    rdv = await addAppointment({ patientId, date: today, time });
  }

  const res = await fetch(`${BASE_URL}/seances`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      rendez_vous_id: rdv.id,
      patient_id: patientId,
      duree_seance: sessionData.duration,
      historique_parametres: sessionData.rawData || null,
      heart_rate_avg: sessionData.heartRate?.avg,
      heart_rate_min: sessionData.heartRate?.min,
      heart_rate_max: sessionData.heartRate?.max,
      spo2_avg: sessionData.spo2?.avg,
      hrv_avg: sessionData.hrv?.avg,
      stress_index: sessionData.stressIndex,
      notes: sessionData.notes
    })
  });
  return handleResponse(res);
};

export const getPatientHistory = async (patientId) => {
  const res = await fetch(`${BASE_URL}/seances/patient/${patientId}`, { headers: headers() });
  const data = await handleResponse(res);
  return data.map(s => ({
    id: s.id,
    patientId: s.patient_id,
    date: s.date_seance,
    duration: s.duree_seance,
    heartRate: {
      avg: s.heart_rate_avg,
      min: s.heart_rate_min,
      max: s.heart_rate_max
    },
    spo2: { avg: s.spo2_avg },
    hrv: { avg: s.hrv_avg },
    stressIndex: s.stress_index,
    notes: s.notes
  }));
};

export const deleteSession = async (sessionId) => {
  const res = await fetch(`${BASE_URL}/seances/${sessionId}`, {
    method: 'DELETE',
    headers: headers()
  });
  return handleResponse(res);
};

// ── initDB (compatibilité — ne fait rien côté MySQL) ─────────
export const initDB = () => {
  console.log('MediLib: Mode API activé — MySQL via Express');
};
