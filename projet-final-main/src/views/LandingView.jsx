import React, { useState, useEffect } from 'react';
import { Activity, ShieldCheck, Lock, Tablet, Users, Database, Bluetooth, Waves, Clock, Heart, Shield, Zap, Radio } from 'lucide-react';
import Magnetic from '../components/Magnetic';
import { motion, AnimatePresence } from 'framer-motion';

const LandingView = ({ onNavigate }) => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    { title: "Authentification", icon: <Lock size={36} />, desc: "" },
    { title: "Gestion Patients", icon: <Users size={36} />, desc: "Planification, suivi et gestion complète du registre patient." },
    { title: "Lancer la Séance", icon: <Activity size={36} />, desc: "Appairage BLE, acquisition PPG et calcul du stress en temps réel." },
    { title: "Archivage", icon: <Database size={36} />, desc: "Sauvegarde automatique des métriques et courbes brutes (CSV + MySQL)." },
  ];

  return (
    <motion.div className="landing-v2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>

      {/* ── AURORA BACKGROUND ─────────────────────────────── */}
      <div className="lv2-aurora">
        <div className="lv2-blob b1" />
        <div className="lv2-blob b2" />
        <div className="lv2-mesh" />
      </div>

      {/* ── HERO ──────────────────────────────────────────── */}
      <section className="lv2-hero">
        <motion.div
          className="lv2-badge"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <span className="lv2-badge-dot" /> PFA · Génie Biomédical · ISTMT 2026
        </motion.div>

        <motion.h1
          className="lv2-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.7 }}
        >
          Stress <span className="lv2-title-accent">Analyzer</span>
        </motion.h1>

        <motion.p
          className="lv2-subtitle"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Système de détection de stress basé sur l'analyse des signaux PPG en temps réel via télémétrie BLE.
        </motion.p>

        <motion.div
          className="lv2-actions"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Magnetic>
            <button className="btn btn-primary lv2-cta" onClick={() => onNavigate('login')}>
              Accéder à l'interface
            </button>
          </Magnetic>
          <Magnetic>
            <button className="btn btn-secondary lv2-cta-sec" onClick={() => onNavigate('register')}>
              Créer un compte
            </button>
          </Magnetic>
        </motion.div>
      </section>

      {/* ── BANNER DÉFILANT ───────────────────────────────── */}


      {/* ── CARDS CAPACITÉS ──────────────────────────────── */}
      <section className="lv2-section">
        <div className="lv2-section-head">
          <span className="lv2-tag">Capacités</span>
          <h2 className="lv2-section-title">Écosystème Intelligent</h2>
        </div>
        <div className="lv2-cap-grid">
          {[
            { icon: <Waves size={22} />, title: "Algorithme ", desc: "" },
            { icon: <Clock size={22} />, title: "Latence Minimale", desc: "" },
            { icon: <Bluetooth size={22} />, title: "Bluetooth BLE", desc: "" },
            { icon: <ShieldCheck size={22} />, title: "Décision Clinique", desc: "" },
          ].map((c, i) => (
            <motion.div
              key={i}
              className="lv2-cap-card glass-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4 }}
            >
              <div className="lv2-cap-icon">{c.icon}</div>
              <h4 className="lv2-cap-title">{c.title}</h4>
              <p className="lv2-cap-desc">{c.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── WORKFLOW ─────────────────────────────────────── */}
      <section className="lv2-section lv2-wf-section">
        <div className="lv2-section-head">
          <span className="lv2-tag">Processus</span>
          <h2 className="lv2-section-title">Comment ça marche ?</h2>
        </div>
        <div className="lv2-wf-grid">
          <div className="lv2-steps">
            {steps.map((s, i) => (
              <motion.div
                key={i}
                className={`lv2-step ${activeStep === i ? 'active' : ''}`}
                onMouseEnter={() => setActiveStep(i)}
                whileHover={{ x: 6 }}
              >
                <div className="lv2-step-num">0{i + 1}</div>
                <div>
                  <h4 className="lv2-step-title">{s.title}</h4>
                  <AnimatePresence>
                    {activeStep === i && (
                      <motion.p
                        className="lv2-step-desc"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                      >
                        {s.desc}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep}
              className="lv2-visual glass-card"
              initial={{ opacity: 0, rotateY: 60 }}
              animate={{ opacity: 1, rotateY: 0 }}
              exit={{ opacity: 0, rotateY: -60 }}
              transition={{ type: 'spring', damping: 18 }}
            >
              <div className="lv2-visual-icon">{steps[activeStep].icon}</div>
              <span className="lv2-visual-label">{steps[activeStep].title}</span>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ── ÉQUIPE ───────────────────────────────────────── */}
      <section className="lv2-section">
        <div className="lv2-section-head">
          <span className="lv2-tag">L'Équipe</span>
          <h2 className="lv2-section-title">Étudiants Ingénieurs</h2>
        </div>
        <div className="lv2-team-grid">
          {[
            { name: "GHABRI Diaa", photo: "/team/diaa.jpg" },
            { name: "SAAFI Eya", photo: "/team/eya.jpg" },
            { name: "YAHYAOUI Mohamed Amir", photo: "/team/amir.jpg" },
          ].map((m, i) => (
            <motion.div
              key={i}
              className="lv2-team-card glass-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              whileHover={{ y: -6 }}
            >
              <div className="lv2-team-avatar">
                <img src={m.photo} alt={m.name} className="lv2-team-img"
                  onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                <div className="lv2-team-fallback"><span>{m.name.charAt(0)}</span></div>
              </div>
              <h3 className="lv2-team-name">{m.name}</h3>
              <span className="lv2-team-role">Élève Ingénieur — Génie Biomédical</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────── */}
      <footer className="lv2-footer">
        <div className="lv2-footer-inner">
          <span className="lv2-footer-brand">Stress <strong>Analyzer</strong></span>
          <span className="lv2-footer-text">PFA · ISTMT · UTM · 2026</span>
          <span className="lv2-footer-text">Génie Biomédical — Detéction de stress par PPG</span>
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{
        __html: `
        .landing-v2 {
          display: flex; flex-direction: column;
          max-width: 1200px; margin: 0 auto;
          padding: 0 2rem 4rem;
          gap: 5rem;
          position: relative;
        }

        /* Aurora */
        .lv2-aurora { position: fixed; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; }
        .lv2-blob { position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.35; }
        .lv2-blob.b1 { width: 45vw; height: 45vw; background: rgba(99,102,241,0.4); top: -10%; left: -5%; animation: blobFloat 18s infinite alternate ease-in-out; }
        .lv2-blob.b2 { width: 50vw; height: 50vw; background: rgba(45,212,191,0.25); bottom: -10%; right: -5%; animation: blobFloat 24s infinite alternate-reverse ease-in-out; }
        .lv2-mesh { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px); background-size: 50px 50px; mask-image: linear-gradient(to bottom, black, transparent); -webkit-mask-image: linear-gradient(to bottom, black, transparent); }
        @keyframes blobFloat { 0% { transform: translate(0,0) scale(1); } 50% { transform: translate(3%, 6%) scale(1.08); } 100% { transform: translate(-5%, 2%) scale(0.96); } }

        /* Hero */
        .lv2-hero { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 4rem 0 0; gap: 1.5rem; }
        .lv2-badge { display: inline-flex; align-items: center; gap: 0.5rem; background: var(--surface); border: 1px solid var(--border); padding: 0.35rem 1rem; border-radius: 99px; font-size: 0.75rem; font-family: 'JetBrains Mono'; color: var(--text-muted); }
        .lv2-badge-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--primary); box-shadow: 0 0 8px var(--primary); animation: pulse 2s infinite; }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
        .lv2-title { font-family: 'Outfit'; font-size: clamp(3rem, 6vw, 5rem); font-weight: 300; letter-spacing: -0.04em; margin: 0; line-height: 1.05; }
        .lv2-title-accent { font-weight: 700; background: var(--gradient-tech); background-clip: text; -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .lv2-subtitle { color: var(--text-muted); font-size: 1.05rem; max-width: 520px; line-height: 1.65; margin: 0; }
        .lv2-actions { display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center; }
        .lv2-cta { padding: 0.75rem 2rem; font-size: 0.95rem; }
        .lv2-cta-sec { padding: 0.75rem 2rem; font-size: 0.95rem; }

        /* Banner */
        .lv2-banner-wrap { width: 100vw; margin-left: -2rem; overflow: hidden; background: var(--surface); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); padding: 0.6rem 0; }
        .lv2-banner { display: flex; width: max-content; gap: 0; animation: scrollBanner 25s linear infinite; }
        .lv2-banner-item { display: flex; align-items: center; gap: 0.4rem; font-family: 'JetBrains Mono'; font-size: 0.78rem; color: var(--text-muted); font-weight: 600; white-space: nowrap; padding: 0 1.5rem; }
        .lv2-sep { color: var(--border); font-size: 1.2rem; }
        @keyframes scrollBanner { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }

        /* Section */
        .lv2-section { display: flex; flex-direction: column; gap: 2rem; }
        .lv2-section-head { text-align: center; }
        .lv2-tag { font-family: 'JetBrains Mono'; font-size: 0.68rem; text-transform: uppercase; letter-spacing: 4px; color: var(--primary); font-weight: 700; }
        .lv2-section-title { font-family: 'Outfit'; font-size: clamp(1.8rem, 3vw, 2.8rem); font-weight: 600; letter-spacing: -0.03em; margin: 0.4rem 0 0; }

        /* Capacités */
        .lv2-cap-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.25rem; }
        @media (max-width: 900px) { .lv2-cap-grid { grid-template-columns: repeat(2, 1fr); } }
        .lv2-cap-card { padding: 1.75rem; border-radius: 20px; display: flex; flex-direction: column; gap: 0.6rem; }
        .lv2-cap-icon { color: var(--primary); }
        .lv2-cap-title { font-family: 'Outfit'; font-size: 1rem; font-weight: 600; margin: 0; }
        .lv2-cap-desc { font-size: 0.85rem; color: var(--text-muted); line-height: 1.5; margin: 0; }

        /* Workflow */
        .lv2-wf-section {}
        .lv2-wf-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; align-items: center; }
        @media (max-width: 768px) { .lv2-wf-grid { grid-template-columns: 1fr; } }
        .lv2-steps { display: flex; flex-direction: column; gap: 0.75rem; }
        .lv2-step { display: flex; gap: 1.25rem; align-items: flex-start; padding: 1rem 1.25rem; border-radius: 16px; border: 1px solid transparent; transition: 0.3s; cursor: pointer; }
        .lv2-step.active { background: var(--surface); border-color: var(--border); }
        .lv2-step-num { font-family: 'Outfit'; font-size: 1.8rem; font-weight: 800; color: var(--primary); opacity: 0.15; min-width: 36px; line-height: 1; }
        .lv2-step.active .lv2-step-num { opacity: 1; }
        .lv2-step-title { font-family: 'Outfit'; font-size: 0.95rem; font-weight: 600; margin: 0 0 0.1rem; }
        .lv2-step-desc { font-size: 0.83rem; color: var(--text-muted); line-height: 1.5; margin: 0; overflow: hidden; }
        .lv2-visual { height: 280px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem; border-radius: 28px; }
        .lv2-visual-icon { color: var(--primary); }
        .lv2-visual-label { font-family: 'Outfit'; font-size: 1.1rem; font-weight: 600; color: var(--text-muted); }

        /* Team */
        .lv2-team-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
        @media (max-width: 700px) { .lv2-team-grid { grid-template-columns: 1fr; } }
        .lv2-team-card { padding: 2rem 1.5rem; border-radius: 24px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 0.75rem; }
        .lv2-team-avatar { width: 100px; height: 100px; border-radius: 28px; overflow: hidden; position: relative; background: var(--secondary); border: 1px solid var(--border); }
        .lv2-team-img { width: 100%; height: 100%; object-fit: cover; }
        .lv2-team-fallback { position: absolute; inset: 0; display: none; align-items: center; justify-content: center; background: var(--gradient-tech); color: white; font-family: 'Outfit'; font-size: 2.5rem; font-weight: 700; }
        .lv2-team-name { font-family: 'Outfit'; font-size: 1rem; font-weight: 700; margin: 0; }
        .lv2-team-role { font-size: 0.75rem; color: var(--primary); font-weight: 500; }

        /* Footer */
        .lv2-footer { border-top: 1px solid var(--border); padding: 1.5rem 0; }
        .lv2-footer-inner { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; }
        .lv2-footer-brand { font-family: 'Outfit'; font-size: 1rem; font-weight: 300; }
        .lv2-footer-brand strong { font-weight: 700; }
        .lv2-footer-text { font-size: 0.75rem; color: var(--text-muted); font-family: 'JetBrains Mono'; }
      `}} />
    </motion.div>
  );
};

export default LandingView;
