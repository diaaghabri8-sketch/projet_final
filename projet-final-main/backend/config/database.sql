-- ============================================================
-- MediLib - Script SQL (basé sur le MCD pfa.loo)
-- Compatible XAMPP MySQL
-- ============================================================

CREATE DATABASE IF NOT EXISTS medilib_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE medilib_db;

-- ============================================================
-- TABLE: medecins
-- ============================================================
CREATE TABLE IF NOT EXISTS medecins (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nom         VARCHAR(100) NOT NULL,
  prenom      VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,
  specialite  VARCHAR(100) DEFAULT NULL,
  telephone   VARCHAR(20)  DEFAULT NULL,
  created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: patients  (prend_en_charge / est_concerné_par)
-- ============================================================
CREATE TABLE IF NOT EXISTS patients (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  medecin_id   INT          NOT NULL,
  nom          VARCHAR(100) NOT NULL,
  prenom       VARCHAR(100) NOT NULL,
  date_nais    DATE         DEFAULT NULL,
  sexe         ENUM('m','f','autre') DEFAULT 'm',
  telephone    VARCHAR(20)  DEFAULT NULL,
  email        VARCHAR(150) DEFAULT NULL,
  adresse      TEXT         DEFAULT NULL,
  derniere_visite DATE      DEFAULT NULL,
  created_at   DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_patient_medecin
    FOREIGN KEY (medecin_id) REFERENCES medecins(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: rendez_vous  (plannfie - entre patient et medecin)
-- ============================================================
CREATE TABLE IF NOT EXISTS rendez_vous (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  patient_id   INT          NOT NULL,
  medecin_id   INT          NOT NULL,
  date_rdv     DATE         NOT NULL,
  heure        TIME         NOT NULL,
  statut       ENUM('upcoming','completed','cancelled') DEFAULT 'upcoming',
  notes        TEXT         DEFAULT NULL,
  created_at   DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_rdv_patient
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  CONSTRAINT fk_rdv_medecin
    FOREIGN KEY (medecin_id) REFERENCES medecins(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: seances  (effectue - donne_lieu / est_concerné_par)
-- Une séance est liée à un rendez_vous (donne lieu)
-- ============================================================
CREATE TABLE IF NOT EXISTS seances (
  id                    INT AUTO_INCREMENT PRIMARY KEY,
  rendez_vous_id        INT          NOT NULL,
  patient_id            INT          NOT NULL,
  medecin_id            INT          NOT NULL,
  date_seance           DATETIME     DEFAULT CURRENT_TIMESTAMP,
  duree_seance          INT          DEFAULT NULL COMMENT 'durée en secondes',
  historique_parametres JSON         DEFAULT NULL COMMENT 'données ECG/BLE brutes',
  -- Métriques cliniques
  heart_rate_avg        FLOAT        DEFAULT NULL,
  heart_rate_min        FLOAT        DEFAULT NULL,
  heart_rate_max        FLOAT        DEFAULT NULL,
  spo2_avg              FLOAT        DEFAULT NULL,
  hrv_avg               FLOAT        DEFAULT NULL,
  stress_index          FLOAT        DEFAULT NULL,
  -- Annotation
  notes                 TEXT         DEFAULT NULL,
  created_at            DATETIME     DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_seance_rdv
    FOREIGN KEY (rendez_vous_id) REFERENCES rendez_vous(id) ON DELETE RESTRICT,
  CONSTRAINT fk_seance_patient
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  CONSTRAINT fk_seance_medecin
    FOREIGN KEY (medecin_id) REFERENCES medecins(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- Données de démonstration
-- ============================================================
INSERT INTO medecins (nom, prenom, email, password, specialite) VALUES
  ('Admin', 'Dr.', 'admin@medilib.fr',
   '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
   'Cardiologie');
-- Mot de passe par défaut : "admin" (hashé bcrypt)

INSERT INTO patients (medecin_id, nom, prenom, date_nais, sexe, derniere_visite) VALUES
  (1, 'Ben Ali',  'Mohsen', '1975-06-15', 'm', '2026-03-10'),
  (1, 'Belaid',   'Aliya',  '1998-11-22', 'f', '2026-02-05'),
  (1, 'El Faz',   'Abdel',  '1955-01-08', 'm', '2025-12-12');

INSERT INTO rendez_vous (patient_id, medecin_id, date_rdv, heure, statut) VALUES
  (1, 1, CURDATE(),              '10:00', 'upcoming'),
  (2, 1, DATE_ADD(CURDATE(),INTERVAL 1 DAY), '14:30', 'upcoming'),
  (3, 1, DATE_SUB(CURDATE(),INTERVAL 1 DAY), '09:15', 'completed');
