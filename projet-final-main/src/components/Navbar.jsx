import React, { useState, useEffect } from 'react';
import { LogOut, Sun, Moon, Bluetooth, ShieldCheck, ArrowLeft } from 'lucide-react';
import Magnetic from './Magnetic';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = ({ doctor, currentView, onNavigate, onLogout, theme, toggleTheme }) => {
  const [scrolled, setScrolled] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearInterval(timer);
    };
  }, []);

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 1000 }}>
      {/* ── BARRE INSTITUTIONNELLE SUPÉRIEURE ─────────────────────── */}
      <div className="inst-bar">
        <img src="/istmt_logo.png" className="inst-logo" alt="ISTMT" />
        <div className="inst-title-block">
          <span className="inst-line-1">Ministère de l'Enseignement Supérieur et de la Recherche Scientifique</span>
          <span className="inst-line-2">Université de Tunis El Manar</span>
          <span className="inst-line-3">Institut Supérieur des Technologies Médicales de Tunis</span>
        </div>
        <img src="/utm_logo.png" className="inst-logo" alt="UTM" />
      </div>

      {/* ── BARRE DE NAVIGATION CONTEXTUELLE ─────────────────────── */}
      <div className={`ctx-bar ${scrolled ? 'ctx-bar-scrolled' : ''}`}>
        <div className="ctx-inner">
          {/* Gauche : retour + brand */}
          <div className="ctx-left">
            <AnimatePresence>
              {currentView !== 'landing' && currentView !== 'login' && currentView !== 'register' && (
                <motion.div
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                >
                  <Magnetic>
                    <button
                      className="back-btn"
                      onClick={() => {
                        if (currentView === 'session') onNavigate('dashboard');
                        else onNavigate('landing');
                      }}
                    >
                      <ArrowLeft size={16} /> Retour
                    </button>
                  </Magnetic>
                </motion.div>
              )}
            </AnimatePresence>

            <Magnetic>
              <div
                className="ctx-brand"
                onClick={() => doctor ? onNavigate('dashboard') : onNavigate('landing')}
              >

                <span className="ctx-brand-name">Stress <strong>Analyzer</strong></span>
              </div>
            </Magnetic>
          </div>

          {/* Droite : thème + auth */}
          <div className="ctx-right">
            <div className="live-clock">
              {currentTime.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}
              <span className="clock-time">{currentTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
            </div>

            <Magnetic>
              <button className="icon-btn theme-btn" onClick={toggleTheme} aria-label="Thème">
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              </button>
            </Magnetic>

            {doctor ? (
              <div className="user-chip">
                <div className="user-avatar">{doctor.name.charAt(0)}</div>
                <span className="user-label">{doctor.name}</span>
                <button className="icon-btn text-danger" onClick={onLogout} title="Déconnexion">
                  <LogOut size={15} />
                </button>
              </div>
            ) : (
              <Magnetic>
                <button className="ctx-login-btn" onClick={() => onNavigate('login')}>
                  Connexion
                </button>
              </Magnetic>
            )}
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        /* ── BARRE INSTITUTIONNELLE ──────────────────────────── */
        .inst-bar {
          width: 100%;
          background: var(--surface);
          border-bottom: 1px solid var(--border);
          backdrop-filter: blur(20px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.4rem 2rem;
          gap: 1rem;
        }
        .inst-logo {
          height: 52px;
          width: auto;
          object-fit: contain;
          flex-shrink: 0;
        }
        .inst-title-block {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 1px;
          flex: 1;
        }
        .inst-line-1 {
          font-size: 0.6rem;
          font-family: 'Outfit';
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.3px;
          font-weight: 500;
        }
        .inst-line-2 {
          font-size: 0.72rem;
          font-family: 'Outfit';
          color: var(--text-main);
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .inst-line-3 {
          font-size: 0.68rem;
          font-family: 'Outfit';
          color: var(--primary);
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }

        /* ── BARRE CONTEXTUELLE ──────────────────────────────── */
        .ctx-bar {
          width: 100%;
          background: var(--surface);
          border-bottom: 1px solid var(--border);
          backdrop-filter: blur(20px);
          transition: box-shadow 0.3s;
        }
        .ctx-bar-scrolled {
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
          border-bottom-color: var(--primary);
        }
        .ctx-inner {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0.5rem 2rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
        }
        .ctx-left  { display: flex; align-items: center; gap: 1rem; }
        .ctx-center { display: flex; align-items: center; gap: 0.5rem; }
        .ctx-right { display: flex; align-items: center; gap: 0.75rem; }

        .back-btn {
          display: flex; align-items: center; gap: 0.4rem;
          background: var(--secondary);
          border: 1px solid var(--border);
          color: var(--text-muted);
          padding: 0.35rem 0.85rem;
          border-radius: 99px;
          font-family: 'Outfit'; font-size: 0.85rem; font-weight: 500;
          cursor: pointer; transition: 0.2s;
        }
        .back-btn:hover { color: var(--primary); border-color: var(--primary); }

        .ctx-brand { display: flex; flex-direction: column; line-height: 1.1; cursor: pointer; }
        .ctx-brand:hover { opacity: 0.8; }
        .ctx-brand-sub { font-size: 0.48rem; font-family: 'JetBrains Mono'; text-transform: uppercase; letter-spacing: 2px; color: var(--primary); font-weight: 800; }
        .ctx-brand-name { font-family: 'Outfit'; font-size: 1rem; font-weight: 300; }
        .ctx-brand-name strong { font-weight: 700; color: var(--text-main); }

        .status-pill-sm {
          display: flex; align-items: center; gap: 0.3rem;
          font-size: 0.68rem; font-family: 'JetBrains Mono';
          color: var(--text-muted);
          background: var(--secondary);
          padding: 0.2rem 0.55rem;
          border-radius: 99px;
          border: 1px solid var(--border);
        }

        .theme-btn {
          background: var(--secondary) !important;
          border: 1px solid var(--border) !important;
          border-radius: 50% !important;
          width: 32px; height: 32px;
        }
        .theme-btn:hover { border-color: var(--primary) !important; }

        .live-clock {
          display: flex; align-items: center; gap: 0.5rem;
          font-family: 'JetBrains Mono', monospace; font-size: 0.75rem;
          color: var(--text-muted);
          background: var(--secondary);
          padding: 0.3rem 0.8rem;
          border-radius: 99px;
          border: 1px solid var(--border);
          text-transform: capitalize;
        }
        .clock-time {
          color: var(--primary); font-weight: 700;
        }

        .ctx-login-btn {
          background: var(--text-main); color: var(--bg-color);
          padding: 0.4rem 1.1rem; border-radius: 99px;
          font-family: 'Outfit'; font-size: 0.85rem; font-weight: 600;
          border: none; cursor: pointer; transition: 0.2s;
        }
        .ctx-login-btn:hover { opacity: 0.85; transform: translateY(-1px); }

        .user-chip {
          display: flex; align-items: center; gap: 0.5rem;
          background: var(--secondary);
          padding: 0.25rem 0.5rem 0.25rem 0.25rem;
          border-radius: 99px; border: 1px solid var(--border);
        }
        .user-avatar {
          width: 28px; height: 28px;
          background: var(--primary); color: white;
          border-radius: 50%;
          font-family: 'Outfit'; font-size: 0.85rem; font-weight: 700;
          display: flex; justify-content: center; align-items: center;
        }
        .user-label {
          font-family: 'Outfit'; font-size: 0.85rem; font-weight: 500;
          color: var(--text-main);
        }
      `}} />
    </div>
  );
};

export default Navbar;
