# MediLib — Backend API

Backend Node.js/Express connecté à XAMPP MySQL, basé sur le MCD `pfa.loo`.

---

## 🗃️ Architecture MCD → BDD

```
MEDECIN ──prend_en_charge──> PATIENT
MEDECIN ──plannfie──────────> RENDEZ_VOUS
PATIENT ──est_concerné_par──> RENDEZ_VOUS
RENDEZ_VOUS ──donne_lieu───> SEANCE
MEDECIN ──effectue──────────> SEANCE
```

Tables MySQL : `medecins`, `patients`, `rendez_vous`, `seances`

---

## 🚀 Installation

### 1. Prérequis
- Node.js ≥ 18
- XAMPP avec MySQL démarré

### 2. Créer la base de données
1. Ouvrir **phpMyAdmin** → `http://localhost/phpmyadmin`
2. Importer le fichier `config/database.sql`

### 3. Installer et lancer
```bash
cd backend
npm install
npm run dev        # Mode développement (nodemon)
# ou
npm start          # Mode production
```

Le serveur démarre sur **http://localhost:5000**

---

## ⚙️ Configuration `.env`
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=           # vide par défaut sur XAMPP
DB_NAME=medilib_db

JWT_SECRET=medilib_super_secret_jwt_key_2026
JWT_EXPIRES_IN=7d

PORT=5000
```

---

## 🔌 Intégration Frontend

Remplacer `src/db.js` par `src/api.js` (fichier `frontend_api.js` fourni).

Dans `App.jsx`, remplacer :
```js
import { initDB, loginDoctor, ... } from './db';
```
par :
```js
import { initDB, loginDoctor, ... } from './api';
```

Les fonctions ont les **mêmes signatures** — aucun autre changement requis.

---

## 📡 Endpoints API

### Auth
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/auth/register` | Inscription médecin |
| POST | `/api/auth/login` | Connexion |
| GET | `/api/auth/me` | Profil connecté |

### Patients
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/patients` | Liste patients |
| POST | `/api/patients` | Créer patient |
| PUT | `/api/patients/:id` | Modifier patient |
| DELETE | `/api/patients/:id` | Supprimer patient |
| PATCH | `/api/patients/:id/last-visit` | MAJ dernière visite |

### Rendez-vous
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/rendez-vous` | Liste RDV |
| POST | `/api/rendez-vous` | Créer RDV |
| PUT | `/api/rendez-vous/:id` | Modifier RDV |
| DELETE | `/api/rendez-vous/:id` | Supprimer RDV |
| PATCH | `/api/rendez-vous/:id/statut` | Changer statut |

### Séances
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/seances` | Toutes les séances |
| GET | `/api/seances/patient/:id` | Historique patient |
| POST | `/api/seances` | Enregistrer séance |
| DELETE | `/api/seances/:id` | Supprimer séance |

---

## 🔐 Authentification

Toutes les routes (sauf `/api/auth/*`) nécessitent un header :
```
Authorization: Bearer <token_jwt>
```

Le token est retourné lors du login/register et doit être stocké côté frontend.

---

## 👤 Compte de démonstration
- Email : `admin@medilib.fr`
- Mot de passe : `admin`
