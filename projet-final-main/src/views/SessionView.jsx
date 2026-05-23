import React, { useState, useEffect, useRef } from 'react';
import useBLE from '../hooks/useBLE';
import ECGCanvas from '../components/ECGCanvas';
import { saveSession } from '../db';
import { ArrowLeft, Activity, Bluetooth, PowerOff, Zap, RefreshCw, Cpu, AlertTriangle, HeartPulse, Brain, Gauge, Info, Pause, Circle, Square } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Magnetic from '../components/Magnetic';

const MiniGraph = React.memo(({ data, color, label, unit, threshold, thresholdType = 'above', type = 'line', secondaryData = null, secondaryColor = null, highlights = [] }) => {
  const width = 400;
  const height = 120;
  const padding = 10;

  const safeId = React.useMemo(() => label.replace(/[^a-zA-Z0-0]/g, '-'), [label]);

  const points = React.useMemo(() => {
    if (!data || data.length < 2) return [];
    const validD = data.filter(v => Number.isFinite(v));
    if (validD.length < 2) return [];

    // Safer min/max without spread to prevent stack overflow
    let min = validD[0], max = validD[0];
    for (let i = 1; i < validD.length; i++) {
      if (validD[i] < min) min = validD[i];
      if (validD[i] > max) max = validD[i];
    }
    min *= 0.95;
    max = max * 1.05 || 1;
    const range = max - min || 1;
    return validD.map((val, i) => ({
      x: (i / (validD.length - 1)) * width,
      y: height - ((val - min) / range) * (height - 2 * padding) - padding
    }));
  }, [data, width, height, padding]);

  const pathData = React.useMemo(() =>
    points.length > 1 ? `M ${points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ')}` : ''
    , [points]);

  const areaData = React.useMemo(() =>
    points.length > 1 ? `${pathData} L ${width},${height} L 0,${height} Z` : ''
    , [pathData, width, height]);

  const secondaryPath = React.useMemo(() => {
    if (!secondaryData || secondaryData.length < 2) return '';
    const sPoints = (function () {
      const validD = secondaryData.filter(v => Number.isFinite(v));
      if (validD.length < 2) return [];
      const min = Math.min(...validD) * 0.95;
      const max = Math.max(...validD) * 1.05 || 1;
      const range = max - min || 1;
      return validD.map((val, i) => ({
        x: (i / (validD.length - 1)) * width,
        y: height - ((val - min) / range) * (height - 2 * padding) - padding
      }));
    })();
    return sPoints.length > 1 ? `M ${sPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ')}` : '';
  }, [secondaryData, width, height, padding]);

  const latestValue = data[data.length - 1];
  const isStressed = threshold && (thresholdType === 'below' ? latestValue < threshold : latestValue > threshold);

  if (!data || data.length === 0) return (
    <div className="mini-graph-placeholder glass-card">Calcul en cours...</div>
  );

  return (
    <div className={`pro-graph-card ${isStressed ? 'alert' : ''}`}>
      <div className="graph-header">
        <div className="title-group">
          <span className="dot" style={{ background: color }}></span>
          <span className="label">{label}</span>
        </div>
        <div className="value-group">
          {highlights.map((h, i) => (
            <span key={i} className="highlight-badge" style={{ borderColor: h.color, color: h.color }}>
              {h.label}: {h.value}
            </span>
          ))}
          <span className="main-value" style={{ color }}>
            {Number(latestValue || 0).toFixed(unit === 'ms' ? 0 : 1)} <small>{unit}</small>
          </span>
        </div>
      </div>
      <div className="svg-stage glass-card themed-graph-bg">
        <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
          <defs>
            <pattern id={`grid-${safeId}`} width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.05" />
            </pattern>
            <linearGradient id={`grad-${safeId}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={color} stopOpacity="0.2" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill={`url(#grid-${safeId})`} />

          {secondaryPath && (
            <path d={secondaryPath} fill="none" stroke={secondaryColor} strokeWidth="1.5" strokeDasharray="4 2" opacity="0.6" />
          )}

          <path d={areaData} fill={`url(#grad-${safeId})`} />
          <path d={pathData} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />

          {threshold && (
            <line x1="0" y1={height / 2.5} x2={width} y2={height / 2.5} stroke="rgba(239, 68, 68, 0.4)" strokeDasharray="5 5" />
          )}
        </svg>
      </div>
    </div>
  );
});


const FrequencyGraph = React.memo(({ data, labels, color, label, unit }) => {
  const width = 400;
  const height = 150;
  const padding = 20;
  const safeId = React.useMemo(() => label.replace(/[^a-zA-Z0-0]/g, '-'), [label]);

  const points = React.useMemo(() => {
    if (!data || data.length < 2) return [];
    const cleanData = data.filter(v => Number.isFinite(v));
    if (cleanData.length < 2) return [];

    let maxVal = cleanData[0];
    for (let i = 1; i < cleanData.length; i++) if (cleanData[i] > maxVal) maxVal = cleanData[i];
    maxVal = (maxVal || 1) * 1.1;

    return cleanData.map((val, i) => ({
      x: (i / (cleanData.length - 1)) * (width - 2 * padding) + padding,
      y: height - (val / maxVal) * (height - 2 * padding) - padding
    }));
  }, [data, width, height, padding]);

  const pathData = React.useMemo(() =>
    points.length > 1 ? `M ${points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ')}` : ''
    , [points]);

  if (!data || data.length < 2) return (
    <div className="mini-graph-placeholder glass-card">Calcul spectral...</div>
  );

  return (
    <div className="pro-graph-card frequency-plot">
      <div className="graph-header">
        <label>{label}</label>
        <span className="main-value" style={{ color }}>Spectrum <small>{unit}</small></span>
      </div>
      <div className="svg-stage glass-card">
        <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <pattern id={`hz-grid-${safeId}`} width="40" height="150" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="150" stroke="rgba(255,255,255,0.05)" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#hz-grid-${safeId})`} />
          <path d={pathData} fill="none" stroke={color} strokeWidth="2" />

          {/* Hz Markers */}
          {[0, 1, 2, 3, 4, 5].map(hz => {
            const x = (hz / 5) * (width - 2 * padding) + padding;
            return (
              <g key={hz}>
                <line x1={x} y1={height - padding} x2={x} y2={height - padding + 5} stroke="var(--text-muted)" />
                <text x={x} y={height - 5} fontSize="8" fill="var(--text-muted)" textAnchor="middle">{hz}Hz</text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
});


class RenderErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-box glass-card p-6 text-center">
          <AlertTriangle size={48} className="mx-auto text-red-500 mb-4" />
          <h2 className="text-xl font-bold mb-2">Erreur de Rendu Critique</h2>
          <p className="text-sm opacity-70 mb-4">{this.state.error?.message}</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>Réinitialiser l'interface</button>
        </div>
      );
    }
    return this.props.children;
  }
}

const getNormativeRMSSD = (age, sex) => {
  if (sex === 'm') {
    if (age <= 14) return 38; if (age <= 19) return 33; if (age <= 24) return 28;
    if (age <= 29) return 27; if (age <= 34) return 24; if (age <= 39) return 21;
    if (age <= 44) return 19; if (age <= 49) return 17; if (age <= 54) return 16;
    if (age <= 59) return 13; if (age <= 64) return 12; if (age <= 69) return 10;
    if (age <= 74) return 9; return 8;
  } else {
    if (age <= 14) return 40; if (age <= 19) return 36; if (age <= 24) return 31;
    if (age <= 29) return 30; if (age <= 34) return 28; if (age <= 39) return 25;
    if (age <= 44) return 22; if (age <= 49) return 19; if (age <= 54) return 18;
    if (age <= 59) return 15; if (age <= 64) return 14; if (age <= 69) return 11;
    if (age <= 74) return 11; return 9;
  }
};

const SessionView = ({ patient, onEndSession }) => {
  const { isConnected, error, connect, disconnect, onData } = useBLE();
  const [bleData, setBleData] = useState({ signalHP: 0, pulse: 0 });
  const [isSimulating, setIsSimulating] = useState(false);
  const [bpm, setBpm] = useState(0);
  const [isBeating, setIsBeating] = useState(false);
  const [hrvMetrics, setHrvMetrics] = useState({ rmssd: 0, hf: 0 });
  const [history, setHistory] = useState({
    bpm: [], rr: [], rmssd: [], signalHP: [], pulseRaw: [],
    hf: [], ppgSpectrum: [], rrSpectrum: [], stressScore: []
  });
  const [compositeScore, setCompositeScore] = useState(0);

  // New Session & Recording States
  const [sessionStatus, setSessionStatus] = useState('idle'); // 'idle', 'running', 'paused'
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const recordingTimeRef = useRef(0);
  const recordedSessionRef = useRef({
    startTime: null,
    duration: 0,
    metrics: [], // { time, bpm, rmssd, hf, stressScore }
    rawCurves: [] // { time, signalHP, pulseRaw }
  });
  const timerRef = useRef(null);
  const recordingStartTimeRef = useRef(0);

  const historyRef = useRef({
    bpm: [], rr: [], rmssd: [], signalHP: [], pulseRaw: [],
    hf: [], ppgSpectrum: [], rrSpectrum: [], stressScore: []
  });
  const lastPeakTimeRef = useRef(null);
  const simIntervalRef = useRef(null);
  const beatTimeoutRef = useRef(null);
  const latestBleDataRef = useRef({ signalHP: 0, pulse: 0 });
  const bpmHistoryRef = useRef([]); // for stable BPM (last 8)
  const rrWindowRef = useRef([]);   // for HRV (last 30s)
  const rrWindowTotalTimeRef = useRef(0);
  const historyLimit = 100; // number of points to keep for graphs
  const maxRecordingPoints = 10000; // Limit to avoid memory bloat
  const fftBuffer128 = useRef(new Float32Array(128)); // Pre-allocated for FFT

  const age = patient.dob ? (new Date().getFullYear() - new Date(patient.dob).getFullYear()) : 35;
  const sex = patient.sex || 'm';
  const rmssdNorm = getNormativeRMSSD(age, sex);

  // --- Optimized Data Sync Loop (Throttled to 5Hz) ---
  useEffect(() => {
    const syncId = setInterval(() => {
      try {
        if (sessionStatus === 'paused') return;

        // Create new references for mutated arrays to trigger React.memo re-renders
        const h = historyRef.current;
        setHistory({
          signalHP: [...h.signalHP],
          pulseRaw: [...h.pulseRaw],
          rr: [...h.rr],
          bpm: [...h.bpm],
          rmssd: [...h.rmssd],
          hf: [...h.hf],
          stressScore: [...h.stressScore],
          ppgSpectrum: h.ppgSpectrum,
          rrSpectrum: h.rrSpectrum
        });
        setBleData(latestBleDataRef.current);

        // Handle Recording Data Log
        if (isRecording) {
          const now = Date.now();
          const p = recordedSessionRef.current;
          if (p.metrics.length < maxRecordingPoints) {
            p.metrics.push({
              time: recordingTimeRef.current,
              timestamp: now,
              bpm: (h.bpm[h.bpm.length - 1] || 0),
              rmssd: (h.rmssd[h.rmssd.length - 1] || 0),
              hf: (h.hf[h.hf.length - 1] || 0),
              stressScore: (h.stressScore[h.stressScore.length - 1] || 0)
            });
            p.rawCurves.push({
              time: recordingTimeRef.current,
              signalHP: latestBleDataRef.current.signalHP,
              pulseRaw: latestBleDataRef.current.pulseRaw
            });
          }
        }
      } catch (err) {
        console.error("UI Sync Error:", err);
      }
    }, 200);

    onData((data) => {
      if (sessionStatus === 'paused') return;
      // 1. Ref storage ONLY (zero render cost here)
      latestBleDataRef.current = data;

      // 2. Update History Ref
      const h = historyRef.current;
      const cleanHP = Number.isFinite(data.signalHP) ? data.signalHP : (h.signalHP[h.signalHP.length - 1] || 0);
      const cleanPulse = Number.isFinite(data.pulse) ? data.pulse : 0;

      h.signalHP.push(cleanHP);
      if (h.signalHP.length > historyLimit) h.signalHP.shift();

      h.pulseRaw.push(cleanPulse);
      if (h.pulseRaw.length > historyLimit) h.pulseRaw.shift();

      // 3. Optimized PPG FFT (Every 5 samples to save CPU)
      if (h.signalHP.length > 10 && h.signalHP.length % 5 === 0) {
        const ppgBufferRaw = h.signalHP.slice(-128);
        const buf = fftBuffer128.current;
        buf.fill(0);

        const offset = 128 - ppgBufferRaw.length;
        let sum = 0;
        for (let i = 0; i < ppgBufferRaw.length; i++) {
          const val = ppgBufferRaw[i];
          buf[offset + i] = val;
          sum += val;
        }

        const meanP = sum / (ppgBufferRaw.length || 1);
        for (let i = offset; i < 128; i++) {
          const hann = 0.5 * (1 - Math.cos(2 * Math.PI * i / 127));
          buf[i] = (buf[i] - meanP) * hann;
        }

        const { spectrum } = computeSpectralPowers(buf, 10);
        h.ppgSpectrum = spectrum.slice(0, 64);
      }

      // 4. Pulse Detection (with 250ms debounce to prevent noise-induced overhead)
      const now = performance.now();
      if (data.pulse > 0 && (!lastPeakTimeRef.current || (now - lastPeakTimeRef.current > 250))) {
        handlePulseDetection(now);
      }
    });

    return () => {
      clearInterval(syncId);
      if (timerRef.current) clearInterval(timerRef.current);
      onData(null); // Cleanup listener
    };
  }, [onData, sessionStatus, isRecording]);

  // Recording Timer Effect
  useEffect(() => {
    if (isRecording && sessionStatus === 'running') {
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          const next = prev + 1;
          recordingTimeRef.current = next;
          return next;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRecording, sessionStatus]);

  const handleStartSession = () => {
    setSessionStatus('running');
    if (!isConnected && !isSimulating) connect();
  };

  const handleHoldSession = () => {
    setSessionStatus(prev => prev === 'paused' ? 'running' : 'paused');
  };

  const handleStopSession = () => {
    setSessionStatus('idle');
    setIsRecording(false);
    setRecordingTime(0);
    recordingTimeRef.current = 0;
    // Option: prompt save before clearing?
  };

  const handleStartRecording = () => {
    if (sessionStatus !== 'running') setSessionStatus('running');
    setIsRecording(true);
    recordedSessionRef.current = {
      startTime: new Date().toISOString(),
      duration: 0,
      metrics: [],
      rawCurves: []
    };
    setRecordingTime(0);
    recordingTimeRef.current = 0;
    recordingStartTimeRef.current = Date.now();
  };

  const handleStopRecording = async () => {
    setIsRecording(false);
    const finalDuration = Math.round((Date.now() - recordingStartTimeRef.current) / 1000);
    recordedSessionRef.current.duration = finalDuration;

    // SAVE TO DB
    try {
      await saveSession(patient.id, {
        duration: finalDuration,
        avgStress: (function () {
          const m = recordedSessionRef.current.metrics;
          if (m.length === 0) return 0;
          return Math.round(m.reduce((a, b) => a + b.stressScore, 0) / m.length);
        })(),
        avgBpm: (function () {
          const m = recordedSessionRef.current.metrics;
          if (m.length === 0) return 0;
          const bm = m.filter(v => v.bpm > 0);
          return bm.length > 0 ? Math.round(bm.reduce((a, b) => a + b.bpm, 0) / bm.length) : 0;
        })(),
        avgRmssd: (function () {
          const m = recordedSessionRef.current.metrics;
          if (m.length === 0) return 0;
          return Math.round(m.reduce((a, b) => a + b.rmssd, 0) / m.length);
        })(),
        data: recordedSessionRef.current
      });
      alert("Séance enregistrée avec succès dans l'historique du patient.");
    } catch (e) {
      console.error("Save Error:", e);
      alert("Une erreur s'est produite lors de l'enregistrement.");
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePulseDetection = (now) => {
    try {
      if (lastPeakTimeRef.current) {
        const rrInterval = now - lastPeakTimeRef.current; // RR en ms

        if (rrInterval > 300 && rrInterval < 1500 && Number.isFinite(rrInterval)) {
          // --- Stable BPM (8 samples mean) ---
          bpmHistoryRef.current.push(rrInterval);
          if (bpmHistoryRef.current.length > 8) bpmHistoryRef.current.shift();

          const meanRR = bpmHistoryRef.current.reduce((a, b) => a + b, 0) / bpmHistoryRef.current.length;
          const stableBpm = Math.round(60000 / meanRR);
          setBpm(stableBpm);

          // Update Trend Ref
          const h = historyRef.current;
          h.rr.push(rrInterval);
          if (h.rr.length > historyLimit) h.rr.shift();
          h.bpm.push(stableBpm);
          if (h.bpm.length > historyLimit) h.bpm.shift();

          // HRV Window (32 seconds) - Optimized sliding window
          rrWindowRef.current.push(rrInterval);
          rrWindowTotalTimeRef.current += rrInterval;

          // Self-healing check if total time becomes corrupted
          if (!Number.isFinite(rrWindowTotalTimeRef.current)) {
            rrWindowTotalTimeRef.current = rrWindowRef.current.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0);
          }

          while (rrWindowTotalTimeRef.current > 32000 && rrWindowRef.current.length > 2) {
            const removed = rrWindowRef.current.shift();
            rrWindowTotalTimeRef.current -= removed;
          }

          if (rrWindowRef.current.length > 20) {
            const hrv = calculateHRV(rrWindowRef.current);
            if (hrv) {
              updateStressScore(hrv, stableBpm);
            }
          }
        }
      }
      lastPeakTimeRef.current = now;
      setIsBeating(true);
      if (beatTimeoutRef.current) clearTimeout(beatTimeoutRef.current);
      beatTimeoutRef.current = setTimeout(() => setIsBeating(false), 150);
    } catch (err) {
      console.error("Pulse Detection Error:", err);
    }
  };

  const updateStressScore = (hrv, currentBpm) => {
    // Phase 3: BPM Normative Decision 
    // Table: 50-60: Very Low, 60-75: Low, 75-85: Moderate, 85-100: High, >100: Critical
    let bpmS = 0;
    if (currentBpm <= 75) bpmS = 0;       // Optimal/Normal
    else if (currentBpm <= 85) bpmS = 40; // Moderate
    else if (currentBpm <= 100) bpmS = 80; // High
    else bpmS = 100;                      // Critical Stress

    // Phase 2: HF Power Normative Decision (Vagal Tone)
    let hfVal = parseFloat(hrv.hf);
    let hfS = 0;
    if (hfVal >= 800) hfS = 0;
    else if (hfVal >= 300) hfS = 20;  // Marginal
    else if (hfVal >= 100) hfS = 70;  // Poor
    else hfS = 100;                  // Depleted

    // Phase 1: RMSSD Normative Decision (P25)
    let rmssdS = 0;
    if (hrv.rmssd >= rmssdNorm) {
      rmssdS = 0;
    } else {
      rmssdS = 100;
    }

    // FINAL COMBINED LOGIC - Weighted Decision (RMSSD=0.5, HF=0.3, BPM=0.2)
    const finalScore = Math.round((rmssdS * 0.5) + (hfS * 0.3) + (bpmS * 0.2));

    setCompositeScore(finalScore);
    const h = historyRef.current;
    h.stressScore.push(finalScore);
    if (h.stressScore.length > historyLimit) h.stressScore.shift();
  };

  const calculateHRV = (intervals) => {
    const N = intervals.length;
    if (N < 5) return null;

    // Ã‰tape 1 : convertir RR en secondes
    const intervalsSec = intervals.map(r => r / 1000);

    // RMSSD (en secondes)
    let sumDiffSq = 0;
    for (let i = 0; i < N - 1; i++) {
      sumDiffSq += Math.pow(intervalsSec[i + 1] - intervalsSec[i], 2);
    }
    const rmssd = Math.sqrt(sumDiffSq / (N - 1));

    // Spectral calculation
    const fs = 4;
    let currentTime = 0;
    const times = intervalsSec.map(r => {
      const t = currentTime;
      currentTime += r;
      return t;
    });

    const tempBuffer = [];
    for (let i = 0; i < 128; i++) {
      const targetT = i * (1 / fs);
      let val = intervalsSec[0];
      for (let j = 0; j < times.length - 1; j++) {
        if (targetT >= times[j] && targetT <= times[j + 1]) {
          const t0 = times[j], t1 = times[j + 1];
          const v0 = intervalsSec[j], v1 = intervalsSec[j + 1];
          const timeSpan = t1 - t0;
          val = timeSpan > 0.001 ? v0 + (v1 - v0) * (targetT - t0) / timeSpan : v0;
          break;
        }
      }
      tempBuffer.push(val);
    }

    const meanResampled = tempBuffer.reduce((a, b) => a + b, 0) / 128;
    const resampled = tempBuffer.map((v, i) => {
      const hann = 0.5 * (1 - Math.cos(2 * Math.PI * i / 127));
      return (v - meanResampled) * hann;
    });

    const { hf, spectrum } = computeSpectralPowers(resampled, fs);

    const metrics = {
      rmssd: Math.round(rmssd * 1000), // conversion en ms pour l'affichage
      hf: Number(hf * 1000000),           // scaling ajustÃ©
      spectrum,
      bpm: bpm // Stabilized BPM from state
    };

    // --- HIERARCHICAL CLINICAL DECISION FUNNEL ---
    const isRmssdLow = metrics.rmssd < rmssdNorm; // HRV drop (P25)
    const isHfLow = parseFloat(metrics.hf) < 300; // Vagal tone drop
    const isBpmHigh = parseFloat(metrics.bpm) > 85; // Cardiovascular activation

    let clinicalStatus = 'Balanced';

    if (isRmssdLow) {
      if (isHfLow) {
        if (isBpmHigh) {
          clinicalStatus = 'High Stress'; // Triple failure (RMSSD + HF + BPM)
        } else {
          clinicalStatus = 'Stressed';      // True Stress (RMSSD + HF)
        }
      } else {
        clinicalStatus = 'Mild Stress';     // Isolated HRV drop (Fatigue)
      }
    } else {
      clinicalStatus = 'Balanced';           // System Stable
    }

    const finalMetrics = { ...metrics, status: clinicalStatus };

    setHrvMetrics(finalMetrics);
    const h = historyRef.current;
    h.rmssd.push(metrics.rmssd); if (h.rmssd.length > historyLimit) h.rmssd.shift();
    h.hf.push(metrics.hf); if (h.hf.length > historyLimit) h.hf.shift();
    h.rrSpectrum = metrics.spectrum;

    return metrics;
  };

  const computeSpectralPowers = (data, fs) => {
    try {
      const N = data.length;
      if (N === 0 || (N & (N - 1)) !== 0) return { lf: 0, hf: 0, spectrum: [] };

      const real = new Float64Array(data);
      const imag = new Float64Array(N);

      // Bit-reversal permutation
      for (let i = 0, j = 0; i < N; i++) {
        if (i < j) {
          [real[i], real[j]] = [real[j], real[i]];
          [imag[i], imag[j]] = [imag[j], imag[i]];
        }
        let m = N >> 1;
        while (m >= 1 && j >= m) {
          j -= m;
          m >>= 1;
        }
        j += m;
      }

      // Cooley-Tukey iterative FFT
      for (let len = 2; len <= N; len <<= 1) {
        const ang = -2 * Math.PI / len;
        const wlenRe = Math.cos(ang);
        const wlenIm = Math.sin(ang);
        for (let i = 0; i < N; i += len) {
          let wRe = 1, wIm = 0;
          for (let j = 0; j < len / 2; j++) {
            const uRe = real[i + j], uIm = imag[i + j];
            const vRe = real[i + j + len / 2] * wRe - imag[i + j + len / 2] * wIm;
            const vIm = real[i + j + len / 2] * wIm + imag[i + j + len / 2] * wRe;
            real[i + j] = uRe + vRe;
            imag[i + j] = uIm + vIm;
            real[i + j + len / 2] = uRe - vRe;
            imag[i + j + len / 2] = uIm - vIm;
            const tmpwRe = wRe * wlenRe - wIm * wlenIm;
            wIm = wRe * wlenIm + wIm * wlenRe;
            wRe = tmpwRe;
          }
        }
      }

      const fullSpectrum = [];
      let hfPower = 0;
      const df = fs / N; // RÃ©solution frÃ©quentielle
      for (let i = 1; i < N / 2; i++) {
        const freq = i * fs / N;
        // Ã‰tape 2 : corriger PSD
        const psd = (real[i] * real[i] + imag[i] * imag[i]) / (fs * N);
        const mag = Math.sqrt(Math.max(0, psd));
        fullSpectrum.push(mag);
        // Ã‰tape 3 : intÃ©grer correctement avec df
        if (freq >= 0.15 && freq <= 0.40) hfPower += psd * df;
      }

      return {
        hf: Number.isFinite(hfPower) ? hfPower : 0,
        spectrum: fullSpectrum
      };
    } catch (e) {
      console.error("Spectral calculation error:", e);
      return { lf: 0, hf: 0, spectrum: [] };
    }
  };

  // Simulation Logic
  useEffect(() => {
    if (isSimulating) {
      disconnect();
      let t = 0;
      simIntervalRef.current = setInterval(() => {
        if (sessionStatus === 'paused') return;
        t += 1;
        // Mock PPG signal update
        const fakeSignal = Math.sin(t * 0.5) * 50 + 512;

        // Update direct display Ref
        latestBleDataRef.current = { signalHP: fakeSignal, pulse: 0 };

        // Update History Ref
        const h = historyRef.current;
        h.signalHP.push(fakeSignal);
        if (h.signalHP.length > historyLimit) h.signalHP.shift();

        // Trigger peak every ~800ms
        if (t % 8 === 0) {
          handlePulseDetection();
        }
      }, 100);
    } else {
      if (simIntervalRef.current) clearInterval(simIntervalRef.current);
    }
    return () => {
      if (simIntervalRef.current) clearInterval(simIntervalRef.current);
      if (beatTimeoutRef.current) clearTimeout(beatTimeoutRef.current);
    };
  }, [isSimulating]);

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { staggerChildren: 0.1, duration: 0.5, ease: "easeOut" }
    },
    exit: {
      opacity: 0,
      y: -20,
      transition: { duration: 0.3 }
    }
  };

  const panelVariants = {
    hidden: { opacity: 0, x: -30 },
    visible: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 100, damping: 15 } }
  };

  // â”€â”€ Graphique combinÃ© PPG + Peaks (crosses rouges) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const CombinedPPGPeaks = React.memo(() => {
    const W = 600, H = 110, pad = 8;
    const sig = history.signalHP;
    const pulseRaw = history.pulseRaw;

    const sigPoints = React.useMemo(() => {
      if (!sig || sig.length < 2) return [];
      const valid = sig.filter(v => Number.isFinite(v));
      if (valid.length < 2) return [];
      let mn = valid[0], mx = valid[0];
      for (let v of valid) { if (v < mn) mn = v; if (v > mx) mx = v; }
      mn *= 0.95; mx = mx * 1.05 || 1;
      const range = mx - mn || 1;
      return valid.map((v, i) => ({
        x: (i / (valid.length - 1)) * W,
        y: H - ((v - mn) / range) * (H - 2 * pad) - pad
      }));
    }, [sig]);

    const peakXs = React.useMemo(() => {
      if (!pulseRaw || !sigPoints.length) return [];
      return pulseRaw.map((v, i) => v > 0 ? i : -1).filter(i => i >= 0).map(i => ({
        x: (i / (pulseRaw.length - 1)) * W,
        y: sigPoints[Math.min(i, sigPoints.length - 1)]?.y ?? H / 2
      }));
    }, [pulseRaw, sigPoints]);

    const pathData = sigPoints.length > 1
      ? `M ${sigPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ')}` : '';

    if (sig.length < 2) return <div className="cpg-placeholder">Acquisition...</div>;
    return (
      <div className="cpg-wrap">
        <div className="cpg-header">
          <span className="cpg-dot" style={{ background: '#00f2fe' }} />
          <span className="cpg-label">Signal PPG + Détection des Pics</span>
          <span className="cpg-val" style={{ color: '#00f2fe' }}>{Number(sig[sig.length - 1] || 0).toFixed(1)} <small>u.a</small></span>
        </div>
        <div className="cpg-stage">
          <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
            <defs>
              <linearGradient id="ppgGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#00f2fe" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#00f2fe" stopOpacity="0" />
              </linearGradient>
            </defs>
            {pathData && <path d={`${pathData} L ${W},${H} L 0,${H} Z`} fill="url(#ppgGrad)" />}
            {pathData && <path d={pathData} fill="none" stroke="#00f2fe" strokeWidth="2" strokeLinecap="round" />}
            {peakXs.map((pt, i) => (
              <g key={i}>
                <line x1={pt.x - 5} y1={pt.y - 5} x2={pt.x + 5} y2={pt.y + 5} stroke="#ef4444" strokeWidth="2" />
                <line x1={pt.x + 5} y1={pt.y - 5} x2={pt.x - 5} y2={pt.y + 5} stroke="#ef4444" strokeWidth="2" />
              </g>
            ))}
          </svg>
        </div>
      </div>
    );
  });

  return (
    <RenderErrorBoundary>
      <motion.div
        className="view-container session-layout"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        {/* TOPBAR */}
        <div className="session-topbar glass-card">
          <Magnetic>
            <button className="btn btn-secondary icon-btn-text" onClick={() => { disconnect(); onEndSession(); }}>
              <ArrowLeft size={16} /> Fin d'examen
            </button>
          </Magnetic>
          <div className="patient-tag">
            Patient : <strong>{patient?.firstName} {patient?.lastName}</strong>
            <span className="pt-id">#{patient?.id}</span>
            <span className="pt-id">{age}a / {sex === 'f' ? 'F' : 'M'}</span>
            <span className="pt-id">RMSSD min: {rmssdNorm}ms</span>
          </div>
          <div className={`timer-badge ${isRecording ? 'pulse-red' : ''}`}>{formatTime(recordingTime)}</div>
        </div>

        <div className="monitor-container">
          {/* â”€â”€ SIDEBAR â”€â”€ */}
          <div className="monitor-sidebar">

            {/* BPM + Score */}
            <motion.div className="panel data-panel glass-card" variants={panelVariants}>
              <h3><HeartPulse size={16} className="mr-2" /> Rythme Cardiaque</h3>
              <div className="bpm-row">
                <motion.div className={`heart-icon ${isBeating ? 'beat' : ''}`} animate={isBeating ? { scale: [1, 1.2, 1] } : {}}>
                  <HeartPulse size={32} color={isBeating ? '#ef4444' : '#64748b'} />
                </motion.div>
                <div className="bpm-value-box">
                  <span className="val">{bpm || '--'}</span>
                  <span className="unit">BPM</span>
                </div>
              </div>
            </motion.div>

            {/* Score + Décision */}
            <motion.div className="panel score-panel glass-card" variants={panelVariants}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <h3 style={{ margin: 0 }}><Gauge size={16} className="mr-2" /> Score de Stress</h3>
                <span className={`score-label ${compositeScore > 80 ? 'high' : compositeScore > 50 ? 'med' : 'low'}`}>
                  {compositeScore > 80 ? 'CRITIQUE' : compositeScore > 50 ? 'MODÉRÉ' : 'OPTIMAL'}
                </span>
              </div>

              {/* Grande jauge principale */}
              <div className="score-gauge-container">
                <svg viewBox="0 0 100 50" className="gauge-svg">
                  <path d="M 10 45 A 40 40 0 0 1 90 45" fill="none" stroke="#ddd" strokeWidth="8" strokeLinecap="round" strokeOpacity="0.1" />
                  <motion.path d="M 10 45 A 40 40 0 0 1 90 45" fill="none" stroke="url(#scoreGradient)" strokeWidth="8" strokeLinecap="round" strokeDasharray="126" strokeDashoffset={126 - (126 * compositeScore / 100)} />
                  <defs>
                    <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#22c55e" />
                      <stop offset="50%" stopColor="#eab308" />
                      <stop offset="100%" stopColor="#ef4444" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="score-value">{compositeScore}</div>
              </div>

              {/* Métriques compactes */}
              <div className="metrics-mini-grid">
                <div className="mmg-box"><label>RMSSD</label><span style={{ color: '#00ff88' }}>{Number(hrvMetrics.rmssd || 0).toFixed(0)}ms</span></div>
                <div className="mmg-box"><label>HF</label><span style={{ color: '#44ff44' }}>{Number(hrvMetrics.hf || 0).toFixed(0)}</span></div>
                <div className="mmg-box" style={{ gridColumn: 'span 2', borderColor: hrvMetrics.status === 'High Stress' ? '#f43f5e' : hrvMetrics.status === 'Stressed' ? '#f59e0b' : '#00ff88' }}>
                  <label>Décision</label>
                  <span style={{ color: hrvMetrics.status === 'High Stress' ? '#f43f5e' : hrvMetrics.status === 'Stressed' ? '#f59e0b' : '#00ff88', fontSize: '0.85rem', fontWeight: 700 }}>{hrvMetrics.status || '...'}</span>
                </div>
              </div>

              {/* ── 3 petites jauges sous-composantes ── */}
              {(() => {
                // Recalcul des scores partiels (miroir de updateStressScore, lecture seule)
                const currentBpm = bpm || 0;
                const bpmS = currentBpm <= 75 ? 0 : currentBpm <= 85 ? 40 : currentBpm <= 100 ? 80 : 100;
                const hfVal = parseFloat(hrvMetrics.hf || 0);
                const hfS = hfVal >= 800 ? 0 : hfVal >= 300 ? 20 : hfVal >= 100 ? 70 : 100;
                const rmssdVal = parseFloat(hrvMetrics.rmssd || 0);
                const rmssdS = rmssdVal >= rmssdNorm ? 0 : 100;

                const miniGaugeColor = (score) =>
                  score <= 30 ? '#22c55e' : score <= 65 ? '#eab308' : '#ef4444';

                const MiniNeedle = ({ score, id, label, detail }) => {
                  const ARC = 94; // strokeDasharray total pour r≈30 (demi-cercle)
                  const offset = ARC - (ARC * score / 100);
                  const col = miniGaugeColor(score);
                  return (
                    <div className="mini-gauge-card">
                      <svg className="mini-gauge-svg" viewBox="0 0 68 36">
                        <defs>
                          <linearGradient id={`mg-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#22c55e" />
                            <stop offset="50%" stopColor="#eab308" />
                            <stop offset="100%" stopColor="#ef4444" />
                          </linearGradient>
                        </defs>
                        {/* Track */}
                        <path d="M 6 32 A 30 30 0 0 1 62 32" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" strokeLinecap="round" />
                        {/* Arc coloré */}
                        <motion.path
                          d="M 6 32 A 30 30 0 0 1 62 32"
                          fill="none"
                          stroke={`url(#mg-${id})`}
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={ARC}
                          strokeDashoffset={offset}
                          transition={{ duration: 0.6, ease: 'easeOut' }}
                        />
                        {/* Score centré */}
                        <text x="34" y="29" textAnchor="middle" fontSize="9" fontWeight="800" fill={col} fontFamily="'JetBrains Mono', monospace">
                          {score}
                        </text>
                      </svg>
                      <label className="mg-label">{label}</label>
                      <span className="mg-val" style={{ color: col }}>{detail}</span>
                    </div>
                  );
                };

                return (
                  <div className="mini-gauges-row">
                    <MiniNeedle score={bpmS} id="bpm" label="BPM" detail={`${currentBpm} bpm`} />
                    <MiniNeedle score={hfS} id="hf" label="HF" detail={`${Number(hfVal).toFixed(0)}`} />
                    <MiniNeedle score={rmssdS} id="rmssd" label="RMSSD" detail={`${Number(rmssdVal).toFixed(0)}ms`} />
                  </div>
                );
              })()}
            </motion.div>

            {/* ContrÃ´les sÃ©ance */}
            <motion.div className="panel recording-panel glass-card" variants={panelVariants}>
              <h3><Zap size={16} className="mr-2" /> Contrôle Séance</h3>
              <div className="session-controls-grid">
                {sessionStatus === 'idle' ? (
                  <button className="btn btn-primary start-btn" onClick={handleStartSession}><Zap size={14} /> START</button>
                ) : (
                  <>
                    <button className={`btn ${sessionStatus === 'paused' ? 'btn-warning' : 'btn-secondary'} hold-btn`} onClick={handleHoldSession}>
                      <Pause size={14} /> {sessionStatus === 'paused' ? 'RESUME' : 'HOLD'}
                    </button>
                    <button className="btn btn-danger stop-btn" onClick={handleStopSession}><Square size={14} /> STOP</button>
                  </>
                )}
              </div>
              <div style={{ marginTop: '0.75rem' }}>
                {!isRecording ? (
                  <button className="btn btn-outline-record w-full" onClick={handleStartRecording}>
                    <Circle size={12} className="fill-red-500 text-red-500 mr-2" /> REC
                  </button>
                ) : (
                  <button className="btn btn-record-active w-full" onClick={handleStopRecording}>
                    <Square size={12} className="mr-2" /> STOP REC
                  </button>
                )}
              </div>
              {isRecording && <div style={{ textAlign: 'center', marginTop: '0.5rem' }}><span className="rec-dot" /> <span style={{ fontSize: '0.68rem', color: '#ef4444', fontWeight: 700, textTransform: 'uppercase' }}>En cours...</span></div>}
            </motion.div>

            {/* Connexion BLE */}
            <motion.div className="panel hardware-panel glass-card" variants={panelVariants}>
              <h3><Bluetooth size={16} className="mr-2" /> Connexion BLE</h3>
              {error && <div className="error-banner mb-3"><AlertTriangle size={13} /> {error}</div>}
              <div className="connection-status">
                <span className={`status-dot ${isConnected ? 'on' : 'off'}`}></span>
                {isConnected ? 'ESP32 CONNECTÉ' : isSimulating ? 'SIMULATION' : 'NON CONNECTÉ'}
              </div>
              <div style={{ display: 'grid', gap: '0.6rem', marginTop: '0.75rem' }}>
                <Magnetic>
                  {!isConnected ? (
                    <button className="btn btn-secondary w-full" style={{ fontSize: '0.8rem', padding: '0.5rem' }} onClick={() => { setIsSimulating(false); connect(); }}>
                      <Zap size={14} /> Appairer ESP32
                    </button>
                  ) : (
                    <button className="btn btn-danger w-full" style={{ fontSize: '0.8rem', padding: '0.5rem' }} onClick={disconnect}>
                      <PowerOff size={14} /> Déconnecter
                    </button>
                  )}
                </Magnetic>
                <Magnetic>
                  <button className={`btn btn-secondary w-full ${isSimulating ? 'active-sim' : ''}`} style={{ fontSize: '0.8rem', padding: '0.5rem' }} onClick={() => setIsSimulating(!isSimulating)}>
                    <RefreshCw size={14} className={isSimulating ? 'spin' : ''} /> {isSimulating ? 'Stop Sim' : 'Simulation'}
                  </button>
                </Magnetic>
              </div>
            </motion.div>

          </div>

          {/* â”€â”€ ZONE GRAPHIQUES â”€â”€ */}
          <motion.div
            className="monitor-main glass-card pro-analytics-hub"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="charts-stack">

              {/* 1. PPG + Peaks combinÃ©s */}
              <CombinedPPGPeaks />

              {/* 2. Intervalles RR */}
              <MiniGraph data={history.rr} color="#38bdf8" label="Intervalles RR (IBI filtré)" unit="ms" />

              {/* 3. Spectres en parallÃ¨le */}
              <div className="dual-charts">
                <FrequencyGraph data={history.ppgSpectrum} color="#a855f7" label="Spectre PPG (10Hz)" unit="Hz" />
                <FrequencyGraph data={history.rrSpectrum} color="#f59e0b" label="Spectre IBI (4Hz)" unit="Hz" />
              </div>

              {/* 4. HF + RMSSD en parallÃ¨le */}
              <div className="dual-charts">
                <MiniGraph data={history.hf} color="#44ff44" label="Puissance HF (0.15–0.40 Hz)" unit="msÂ²" />
                <MiniGraph data={history.rmssd} color="#00ff88" label="RMSSD (HRV court terme)" unit="ms" threshold={rmssdNorm} thresholdType="below" />
              </div>

            </div>
          </motion.div>
        </div>


        <style dangerouslySetInnerHTML={{
          __html: `
          /* ── 3 petites jauges ── */
.mini-gauges-row { display:grid; grid-template-columns:1fr 1fr 1fr; gap:0.5rem; margin-top:0.75rem; }
.mini-gauge-card { background:rgba(0,0,0,0.03); border:1px solid var(--border); border-radius:10px; padding:0.5rem 0.4rem 0.35rem; display:flex; flex-direction:column; align-items:center; gap:2px; }
.mini-gauge-svg { width:68px; overflow:visible; }
.mg-label { font-size:0.52rem; color:var(--text-muted); text-transform:uppercase; font-weight:700; letter-spacing:0.05em; text-align:center; }
.mg-val { font-family:'JetBrains Mono'; font-weight:900; font-size:0.68rem; }
        /* â”€â”€ TOPBAR â”€â”€ */
        .session-topbar { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:0.5rem; padding:0.6rem 1.25rem; margin-bottom:0.75rem; }
        .pt-id { font-family:'JetBrains Mono'; font-size:0.7rem; background:var(--secondary); padding:0.15rem 0.5rem; border-radius:6px; opacity:0.6; }
        
        /* â”€â”€ LAYOUT â”€â”€ */
        .monitor-container { display:grid; grid-template-columns:280px 1fr; gap:1.25rem; align-items:start; }
        .monitor-sidebar { display:flex; flex-direction:column; gap:0.75rem; }
        .panel { padding:1rem 1.25rem; border-radius:16px; }
        .panel h3 { display:flex; align-items:center; font-size:0.75rem; margin:0 0 0.75rem; color:var(--text-muted); font-weight:700; text-transform:uppercase; letter-spacing:1px; }

        /* BPM row compact */
        .bpm-row { display:flex; align-items:center; gap:1rem; padding:0.25rem 0; }
        .bpm-value-box .val { font-size:2.8rem; font-weight:400; font-family:'JetBrains Mono'; background:var(--gradient-tech); background-clip:text; -webkit-background-clip:text; -webkit-text-fill-color:transparent; line-height:1; }
        .bpm-value-box .unit { font-size:0.75rem; color:var(--text-muted); font-family:'Outfit'; font-weight:700; letter-spacing:2px; }

        /* MÃ©triques mini */
        .metrics-mini-grid { display:grid; grid-template-columns:1fr 1fr; gap:0.5rem; margin-top:0.75rem; }
        .mmg-box { background:rgba(0,0,0,0.03); padding:0.5rem 0.6rem; border-radius:10px; border:1px solid var(--border); }
        .mmg-box label { display:block; font-size:0.58rem; color:var(--text-muted); text-transform:uppercase; font-weight:700; margin-bottom:2px; }
        .mmg-box span { font-family:'JetBrains Mono'; font-weight:800; font-size:0.9rem; color:var(--primary); }

        /* Gauge compact */
        .score-gauge-container { position:relative; width:100%; height:75px; display:flex; align-items:center; justify-content:center; }
        .gauge-svg { width:140px; }
        .score-value { position:absolute; bottom:0; font-size:1.8rem; font-weight:900; color:var(--text-main); }
        .score-label { font-size:0.6rem; font-weight:800; padding:2px 6px; border-radius:4px; }
        .score-label.low { background:#22c55e22; color:#22c55e; }
        .score-label.med { background:#eab30822; color:#eab308; }
        .score-label.high { background:#ef444422; color:#ef4444; }

        /* ContrÃ´les */
        .session-controls-grid { display:grid; grid-template-columns:1fr 1fr; gap:0.5rem; }
        .session-controls-grid .start-btn { grid-column:span 2; }
        .btn-warning { background:#eab308; color:#000; }
        .btn-outline-record { border:1px solid rgba(239,68,68,0.4); color:white; background:rgba(239,68,68,0.05); font-size:0.8rem; padding:0.45rem; }
        .btn-outline-record:hover { background:rgba(239,68,68,0.15); border-color:#ef4444; }
        .btn-record-active { background:#ef4444; color:white; font-size:0.8rem; padding:0.45rem; animation:rec-glow 2s infinite; }
        .timer-badge { background:rgba(0,0,0,0.4); padding:3px 10px; border-radius:6px; font-family:'JetBrains Mono'; font-weight:800; color:var(--primary); font-size:0.85rem; border:1px solid var(--border); }
        .pulse-red { color:#ef4444; }
        .rec-dot { width:7px; height:7px; background:#ef4444; border-radius:50%; display:inline-block; animation:blink 1s infinite; }
        @keyframes rec-glow { 0%,100%{box-shadow:0 0 5px rgba(239,68,68,0.2);}50%{box-shadow:0 0 18px rgba(239,68,68,0.4);} }
        @keyframes blink { 0%,100%{opacity:1;}50%{opacity:0.3;} }
        .active-sim { border-color:var(--primary)!important; color:var(--primary)!important; }
        .spin { animation:rotate 2s linear infinite; }
        @keyframes rotate { 100%{transform:rotate(360deg);} }
        .error-banner { display:flex; align-items:center; gap:0.5rem; background:rgba(239,68,68,0.1); color:var(--danger); padding:0.5rem 0.75rem; border-radius:10px; font-size:0.8rem; border:1px solid rgba(239,68,68,0.2); }
        .connection-status { background:var(--secondary); padding:0.5rem 0.75rem; border-radius:10px; font-size:0.8rem; display:flex; align-items:center; gap:0.5rem; font-weight:500; }
        .status-dot { width:9px; height:9px; border-radius:50%; background:var(--text-muted); flex-shrink:0; }
        .status-dot.on { background:var(--success); box-shadow:0 0 8px var(--success); }

        /* â”€â”€ GRAPHIQUES â”€â”€ */
        .pro-analytics-hub { padding:1.25rem; }
        .charts-stack { display:flex; flex-direction:column; gap:1.25rem; }
        .dual-charts { display:grid; grid-template-columns:1fr 1fr; gap:1rem; }

        /* Graphique PPG+Peaks combinÃ© */
        .cpg-wrap { display:flex; flex-direction:column; gap:0.5rem; }
        .cpg-header { display:flex; align-items:center; gap:0.6rem; }
        .cpg-dot { width:7px; height:7px; border-radius:50%; flex-shrink:0; box-shadow:0 0 8px currentColor; }
        .cpg-label { font-size:0.7rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.05em; flex:1; }
        .cpg-val { font-family:'Outfit'; font-weight:800; font-size:1.2rem; }
        .cpg-val small { font-size:0.65rem; opacity:0.5; }
        .cpg-stage { background:#050508; border:1px solid rgba(255,255,255,0.03); border-radius:14px; overflow:hidden; padding:0.4rem; }
        .cpg-placeholder { height:110px; display:flex; align-items:center; justify-content:center; color:var(--text-muted); font-size:0.8rem; background:var(--secondary); border-radius:14px; }

        /* Mini graphs */
        .pro-graph-card { display:flex; flex-direction:column; gap:0.5rem; }
        .pro-graph-card.alert .main-value { color:var(--danger)!important; }
        .graph-header { display:flex; justify-content:space-between; align-items:center; }
        .title-group { display:flex; align-items:center; gap:0.5rem; }
        .title-group .dot { width:7px; height:7px; border-radius:50%; box-shadow:0 0 8px currentColor; }
        .title-group .label { font-size:0.7rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.05em; }
        .value-group { display:flex; align-items:center; gap:0.5rem; }
        .main-value { font-family:'Outfit'; font-weight:800; font-size:1.25rem; }
        .main-value small { font-size:0.65rem; opacity:0.5; }
        .highlight-badge { padding:0.15rem 0.4rem; border-radius:5px; border:1px solid; font-size:0.65rem; font-family:'JetBrains Mono'; }
        .svg-stage { padding:0.4rem; border-radius:14px; overflow:hidden; background:#050508!important; border:1px solid rgba(255,255,255,0.03); }
        .svg-stage.themed-graph-bg { background:var(--secondary)!important; border:1px solid var(--border); }
        .mini-graph-placeholder { height:100px; display:flex; align-items:center; justify-content:center; color:var(--text-muted); font-size:0.8rem; }
        .frequency-plot .svg-stage { }

        /* Pulse slow */
        .pulse-slow { animation:pulse 3s infinite ease-in-out; }
        @keyframes pulse { 0%,100%{opacity:0.5;transform:scale(1);}50%{opacity:1;transform:scale(1.1);} }

        .error-boundary-box { background:rgba(10,10,15,0.95); border:2px solid #ef4444; box-shadow:0 0 50px rgba(239,68,68,0.2); max-width:500px; margin:100px auto; color:white; }
        `}} />
      </motion.div>
    </RenderErrorBoundary>
  );
};

export default SessionView;
