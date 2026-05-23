-- ============================================================
--  MediLib – Schéma MySQL (basé sur le MCD pfa.loo)
--  Entités : MEDECIN, PATIENT, RENDEZ_VOUS, SCEANCE
-- ============================================================

CREATE DATABASE IF NOT EXISTS medilib CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE medilib;

-- ─────────────────────────────────────────
--  Table MEDECIN
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS medecin (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nom           VARCHAR(100)        NOT NULL,
  prenom        VARCHAR(100)        NOT NULL,
  email         VARCHAR(150)        NOT NULL UNIQUE,
  mot_de_passe  VARCHAR(255)        NOT NULL,  -- hash bcrypt
  created_at    TIMESTAMP           DEFAULT CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────
--  Table PATIENT
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS patient (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  nom              VARCHAR(100)        NOT NULL,
  prenom           VARCHAR(100)        NOT NULL,
  date_naissance   DATE,
  sexe             ENUM('m','f','autre') DEFAULT 'm',
  derniere_visite  DATE,
  medecin_id       INT                 NOT NULL,  -- prend_en_charge
  created_at       TIMESTAMP           DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_patient_medecin FOREIGN KEY (medecin_id)
    REFERENCES medecin(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
--  Table RENDEZ_VOUS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS rendez_vous (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  date_rdv     DATE                 NOT NULL,
  heure        TIME                 NOT NULL,
  statut       ENUM('upcoming','completed','cancelled') DEFAULT 'upcoming',
  patient_id   INT                  NOT NULL,
  medecin_id   INT                  NOT NULL,
  created_at   TIMESTAMP            DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rdv_patient FOREIGN KEY (patient_id)
    REFERENCES patient(id) ON DELETE CASCADE,
  CONSTRAINT fk_rdv_medecin FOREIGN KEY (medecin_id)
    REFERENCES medecin(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
--  Table SCEANCE  (plannifie / effectue / est_concerne_par)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sceance (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  duree_sceance     INT,                    -- durée en secondes
  historique_params TEXT,                   -- JSON sérialisé des params ECG/bio
  rendez_vous_id    INT,                    -- plannifie
  patient_id        INT          NOT NULL,  -- est_concerne_par
  medecin_id        INT          NOT NULL,  -- effectue
  created_at        TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sceance_rdv     FOREIGN KEY (rendez_vous_id)
    REFERENCES rendez_vous(id) ON DELETE SET NULL,
  CONSTRAINT fk_sceance_patient FOREIGN KEY (patient_id)
    REFERENCES patient(id) ON DELETE CASCADE,
  CONSTRAINT fk_sceance_medecin FOREIGN KEY (medecin_id)
    REFERENCES medecin(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
--  Données de démarrage (médecin admin)
-- ─────────────────────────────────────────
-- mot de passe = "admin"  (hash bcrypt généré à l'init)
INSERT IGNORE INTO medecin (id, nom, prenom, email, mot_de_passe)
VALUES (1, 'Admin', 'Dr.', 'admin@medilib.fr',
        '$2b$10$YZ4W2Q3r5LkMNpOqRsTuue8v1X0wHjK.IuGdEfAbCdEfAbCdEfAb');
