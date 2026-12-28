import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  Copy,
  Check,
  Download,
  Mic,
  MicOff,
  Play,
  Radio,
  Sliders,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
} from 'lucide-react';

interface RecordedSession {
  id: string;
  title: string;
  createdAt: string;
  durationSec: number;
  sizeBytes: number;
  blobUrl: string;
  mimeType: string;
}

type AudioSourceMode = 'synth' | 'mic';
type VisualizerMode = 'spectrum' | 'waveform';

function formatTimecode(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const LiveBroadcastStudio: React.FC = () => {
  // Audio source & engine state
  const [sourceMode, setSourceMode] = useState<AudioSourceMode>('synth');
  const [isAudioRunning, setIsAudioRunning] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [bpm, setBpm] = useState(128);
  const [cutoffHz, setCutoffHz] = useState(4200);
  const [resonance, setResonance] = useState(3.5);
  const [masterGain, setMasterGain] = useState(0.75);
  const [visualizerMode, setVisualizerMode] = useState<VisualizerMode>('spectrum');
  const [audioError, setAudioError] = useState<string | null>(null);
  const [peakDb, setPeakDb] = useState<number>(-60);
  const [currentStep, setCurrentStep] = useState<number>(0);

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSec, setRecordingSec] = useState(0);
  const [sessionTitle, setSessionTitle] = useState('Offenbach Hybrid Live Session');
  const [recordings, setRecordings] = useState<RecordedSession[]>([]);

  // Broadcast / RTMP state
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastSec, setBroadcastSec] = useState(0);
  const [streamPlatform, setStreamPlatform] = useState<'youtube' | 'icecast' | 'custom'>('youtube');
  const [rtmpUrl, setRtmpUrl] = useState('rtmp://a.rtmp.youtube.com/live2');
  const [streamKey, setStreamKey] = useState('');
  const [showStreamKey, setShowStreamKey] = useState(false);
  const [streamQuality, setStreamQuality] = useState<'320k' | 'flac'>('320k');
  const [copiedEmbed, setCopiedEmbed] = useState(false);

  // Web Audio refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const streamDestRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const sequencerTimerRef = useRef<number | null>(null);
  const stepCounterRef = useRef<number>(0);
  const bpmRef = useRef<number>(bpm);

  // Recorder refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingStartRef = useRef<number>(0);

  // Canvas & animation refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const peakHoldRef = useRef<number[]>(new Array(64).fill(0));

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  useEffect(() => {
    if (filterRef.current && audioCtxRef.current) {
      filterRef.current.frequency.setTargetAtTime(cutoffHz, audioCtxRef.current.currentTime, 0.03);
      filterRef.current.Q.setTargetAtTime(resonance, audioCtxRef.current.currentTime, 0.03);
    }
  }, [cutoffHz, resonance]);

  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        isMuted ? 0 : masterGain,
        audioCtxRef.current.currentTime,
        0.02
      );
    }
  }, [masterGain, isMuted]);

  // Timers for recording & live broadcast
  useEffect(() => {
    if (!isRecording) return;
    const interval = window.setInterval(() => {
      setRecordingSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRecording]);

  useEffect(() => {
    if (!isBroadcasting) return;
    const interval = window.setInterval(() => {
      setBroadcastSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isBroadcasting]);

  // Platform preset switcher
  const handlePlatformChange = (platform: 'youtube' | 'icecast' | 'custom') => {
    setStreamPlatform(platform);
    if (platform === 'youtube') {
      setRtmpUrl('rtmp://a.rtmp.youtube.com/live2');
    } else if (platform === 'icecast') {
      setRtmpUrl('https://stream.anthony-rother.com:8443/hybrid-live.ogg');
    } else {
      setRtmpUrl('rtmp://ingest.datapunk.de/live');
    }
  };

  // Procedural 808 + Frankfurt Electro Synth step trigger
  const triggerElectroStep = useCallback((ctx: AudioContext, dest: AudioNode, step: number) => {
    const now = ctx.currentTime;

    // Classic broken Electro 808 kick pattern (steps 0, 3, 6, 10, 14)
    if (step === 0 || step === 3 || step === 6 || step === 10) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.34);

      gain.gain.setValueAtTime(0.85, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.38);
    }

    // Crisp analog snare on 4 & 12
    if (step === 4 || step === 12) {
      // Noise burst
      const bufferSize = Math.floor(ctx.sampleRate * 0.16);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1100, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.42, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      noise.connect(hp);
      hp.connect(nGain);
      nGain.connect(dest);
      noise.start(now);

      // Snare tonal body
      const body = ctx.createOscillator();
      const bGain = ctx.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(210, now);
      body.frequency.exponentialRampToValueAtTime(115, now + 0.08);
      bGain.gain.setValueAtTime(0.35, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      body.connect(bGain);
      bGain.connect(dest);
      body.start(now);
      body.stop(now + 0.12);
    }

    // Metallic 808 hi-hat on 16ths with accent
    if (step % 2 === 0 || step === 15) {
      const bufferSize = Math.floor(ctx.sampleRate * 0.045);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const hat = ctx.createBufferSource();
      hat.buffer = buffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(7500, now);

      const hGain = ctx.createGain();
      const accent = step % 4 === 2 ? 0.18 : 0.09;
      hGain.gain.setValueAtTime(accent, now);
      hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      hat.connect(hp);
      hp.connect(hGain);
      hGain.connect(dest);
      hat.start(now);
    }

    // Dark Frankfurt Electro sawtooth bassline (C minor / Phrygian feel)
    const bassNotes: Record<number, number> = {
      0: 65.41, // C2
      2: 65.41,
      3: 77.78, // Eb2
      6: 65.41,
      8: 58.27, // Bb1
      10: 61.74, // B1 / tension
      11: 65.41,
      14: 73.42, // D2
      15: 77.78, // Eb2
    };

    const freq = bassNotes[step];
    if (freq) {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const vcf = ctx.createBiquadFilter();
      const vca = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'square';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 0.996, now);

      vcf.type = 'lowpass';
      vcf.frequency.setValueAtTime(920, now);
      vcf.frequency.exponentialRampToValueAtTime(190, now + 0.14);
      vcf.Q.setValueAtTime(4.2, now);

      vca.gain.setValueAtTime(0.28, now);
      vca.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

      osc1.connect(vcf);
      osc2.connect(vcf);
      vcf.connect(vca);
      vca.connect(dest);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.18);
      osc2.stop(now + 0.18);
    }

    // Robotic vocoder-like harmonic chord stab on steps 0 and 8
    if (step === 0 || step === 9) {
      const chord = step === 0 ? [261.63, 311.13, 392.0] : [233.08, 293.66, 349.23];
      chord.forEach((f) => {
        const osc = ctx.createOscillator();
        const bp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1400, now);
        bp.Q.setValueAtTime(5.5, now);
        g.gain.setValueAtTime(0.055, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(bp);
        bp.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 0.3);
      });
    }
  }, []);

  const stopAudioEngine = useCallback(() => {
    if (sequencerTimerRef.current !== null) {
      window.clearTimeout(sequencerTimerRef.current);
      sequencerTimerRef.current = null;
    }
    if (micSourceRef.current) {
      try {
        micSourceRef.current.disconnect();
      } catch {
        // ignore
      }
      micSourceRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    filterRef.current = null;
    masterGainRef.current = null;
    streamDestRef.current = null;
    setIsAudioRunning(false);
    setIsRecording(false);
    setPeakDb(-60);
  }, []);

  const startAudioEngine = useCallback(
    async (mode: AudioSourceMode) => {
      setAudioError(null);
      stopAudioEngine();

      try {
        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioContextClass();
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = cutoffHz;
        filter.Q.value = resonance;

        const gain = ctx.createGain();
        gain.gain.value = isMuted ? 0 : masterGain;

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.78;

        const streamDest = ctx.createMediaStreamDestination();

        filter.connect(gain);
        gain.connect(analyser);
        analyser.connect(ctx.destination);
        // Always route signal into recorder destination even if monitor is muted
        filter.connect(streamDest);

        audioCtxRef.current = ctx;
        filterRef.current = filter;
        masterGainRef.current = gain;
        analyserRef.current = analyser;
        streamDestRef.current = streamDest;

        if (mode === 'mic') {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: false,
              noiseSuppression: false,
              autoGainControl: false,
            },
          });
          micStreamRef.current = stream;
          const micSource = ctx.createMediaStreamSource(stream);
          micSource.connect(filter);
          micSourceRef.current = micSource;
        } else {
          // Run internal 16-step hardware electro clock
          stepCounterRef.current = 0;
          const scheduleNext = () => {
            if (!audioCtxRef.current || !filterRef.current) return;
            const step = stepCounterRef.current % 16;
            setCurrentStep(step);
            triggerElectroStep(audioCtxRef.current, filterRef.current, step);
            stepCounterRef.current += 1;
            const stepMs = (60 / bpmRef.current / 4) * 1000;
            sequencerTimerRef.current = window.setTimeout(scheduleNext, stepMs);
          };
          scheduleNext();
        }

        setSourceMode(mode);
        setIsAudioRunning(true);
      } catch (err) {
        stopAudioEngine();
        if (mode === 'mic') {
          setAudioError(
            'Kein Zugriff auf Audio-Interface oder Mikrofon möglich. Bitte Browser-Berechtigung prüfen oder den internen Electro-Generator nutzen.'
          );
        } else {
          setAudioError(
            err instanceof Error ? err.message : 'Audio-Engine konnte nicht gestartet werden.'
          );
        }
      }
    },
    [cutoffHz, isMuted, masterGain, resonance, stopAudioEngine, triggerElectroStep]
  );

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopAudioEngine();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [stopAudioEngine]);

  // Canvas 60fps Spectrum & Oscilloscope Visualizer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderFrame = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.floor(rect.width * dpr) || canvas.height !== Math.floor(rect.height * dpr)) {
        canvas.width = Math.floor(rect.width * dpr);
        canvas.height = Math.floor(rect.height * dpr);
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Matte dark studio backdrop
      ctx.fillStyle = '#09090B';
      ctx.fillRect(0, 0, w, h);

      // Hairline studio dB grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        const y = (h / 4) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      for (let i = 1; i < 8; i++) {
        const x = (w / 8) * i;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      const analyser = analyserRef.current;
      if (!analyser || !isAudioRunning) {
        // Calm resting baseline
        ctx.strokeStyle = 'rgba(244, 244, 245, 0.2)';
        ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();
        rafRef.current = requestAnimationFrame(renderFrame);
        return;
      }

      // Compute RMS peak level for dBFS meter
      const timeData = new Float32Array(analyser.fftSize);
      analyser.getFloatTimeDomainData(timeData);
      let maxSample = 0;
      for (let i = 0; i < timeData.length; i++) {
        const abs = Math.abs(timeData[i]);
        if (abs > maxSample) maxSample = abs;
      }
      const db = maxSample > 0.0001 ? Math.max(-60, Math.min(0, 20 * Math.log10(maxSample))) : -60;
      setPeakDb(db);

      if (visualizerMode === 'spectrum') {
        const freqData = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(freqData);
        const bars = 64;
        const barGap = 2 * dpr;
        const barWidth = Math.max(2, (w - barGap * (bars + 1)) / bars);

        for (let i = 0; i < bars; i++) {
          // Logarithmic bin mapping for musical frequency distribution
          const binIndex = Math.floor(Math.pow(i / bars, 1.65) * (freqData.length * 0.45));
          const val = freqData[binIndex] / 255;
          const barHeight = val * (h * 0.86);

          if (barHeight > peakHoldRef.current[i]) {
            peakHoldRef.current[i] = barHeight;
          } else {
            peakHoldRef.current[i] = Math.max(0, peakHoldRef.current[i] - 0.9 * dpr);
          }

          const x = barGap + i * (barWidth + barGap);
          const y = h - barHeight;

          ctx.fillStyle = val > 0.78 ? '#E11D48' : 'rgba(244, 244, 245, 0.82)';
          ctx.fillRect(x, y, barWidth, barHeight);

          // Peak hold cap
          ctx.fillStyle = '#E11D48';
          ctx.fillRect(x, h - peakHoldRef.current[i] - 2 * dpr, barWidth, 2 * dpr);
        }
      } else {
        // Stereo Oscilloscope Waveform
        ctx.strokeStyle = '#F4F4F5';
        ctx.lineWidth = 2 * dpr;
        ctx.beginPath();
        const sliceWidth = w / timeData.length;
        for (let i = 0; i < timeData.length; i++) {
          const v = timeData[i];
          const x = i * sliceWidth;
          const y = h / 2 + v * (h * 0.42);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Subtle crimson center zero-crossing axis
        ctx.strokeStyle = 'rgba(225, 29, 72, 0.35)';
        ctx.lineWidth = 1 * dpr;
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();
      }

      rafRef.current = requestAnimationFrame(renderFrame);
    };

    rafRef.current = requestAnimationFrame(renderFrame);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isAudioRunning, visualizerMode]);

  // Start / Stop Live Recording via MediaRecorder
  const toggleRecording = async () => {
    if (isRecording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    if (!isAudioRunning) {
      await startAudioEngine(sourceMode);
    }

    const dest = streamDestRef.current;
    if (!dest) {
      setAudioError('Bitte zuerst das Audio-Signal aktivieren.');
      return;
    }

    try {
      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
      const supportedMime = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || '';
      const recorder = supportedMime
        ? new MediaRecorder(dest.stream, { mimeType: supportedMime })
        : new MediaRecorder(dest.stream);

      recordedChunksRef.current = [];
      recordingStartRef.current = Date.now();
      setRecordingSec(0);

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        const blobUrl = URL.createObjectURL(blob);
        const durationSec = Math.max(1, Math.round((Date.now() - recordingStartRef.current) / 1000));
        const newSession: RecordedSession = {
          id: `rec-${Date.now()}`,
          title: sessionTitle.trim() || `Live-Aufnahme ${recordings.length + 1}`,
          createdAt: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
          durationSec,
          sizeBytes: blob.size,
          blobUrl,
          mimeType,
        };
        setRecordings((prev) => [newSession, ...prev]);
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsRecording(true);
    } catch {
      setAudioError('Aufnahme wird von diesem Browser-Kontext nicht unterstützt.');
    }
  };

  const toggleBroadcast = async () => {
    if (isBroadcasting) {
      setIsBroadcasting(false);
      setBroadcastSec(0);
      return;
    }
    if (!isAudioRunning) {
      await startAudioEngine(sourceMode);
    }
    setBroadcastSec(0);
    setIsBroadcasting(true);
  };

  const handleCopyEmbed = () => {
    const snippet = `<iframe src="${window.location.origin}/#live-studio" width="100%" height="520" frameborder="0" allow="autoplay; microphone" title="Anthony Rother Live Broadcast"></iframe>`;
    navigator.clipboard.writeText(snippet).then(() => {
      setCopiedEmbed(true);
      setTimeout(() => setCopiedEmbed(false), 2200);
    });
  };

  const deleteRecording = (id: string) => {
    setRecordings((prev) => {
      const target = prev.find((r) => r.id === id);
      if (target) URL.revokeObjectURL(target.blobUrl);
      return prev.filter((r) => r.id !== id);
    });
  };

  const meterPercentage = Math.max(0, Math.min(100, ((peakDb + 60) / 60) * 100));

  return (
    <section id="live-studio" className="border-t border-white/10 py-20 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        {/* Section Header */}
        <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-medium tracking-wider text-zinc-400">
              01. Live-Broadcast &amp; Recording-Konsole
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Live-Aufnahmen streamen und direkt mitschneiden
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-zinc-400">
              Direktes Web-Audio-Routing für das Mischpult-Signal (z. B. AVID Venue SC-48 oder
              USB-Audio-Interface) sowie ein integrierter 808-Electro-Signalgenerator zum sofortigen
              Soundcheck — inklusive Echtzeit-Spektrumanalyse, Filter-Steuerung und lokalem
              Live-Mitschnitt.
            </p>
          </div>

          {/* Real Live State Readout (only active dot when live or recording) */}
          <div className="flex flex-wrap items-center gap-6 border-t border-white/10 pt-4 text-xs text-zinc-400 lg:border-t-0 lg:pt-0">
            <div className="flex items-center gap-2 font-mono tabular-nums">
              {isBroadcasting && (
                <span
                  className="inline-block h-2 w-2 rounded-full bg-[#E11D48] animate-pulse"
                  aria-hidden="true"
                />
              )}
              <span className={isBroadcasting ? 'text-white font-medium' : 'text-zinc-400'}>
                {isBroadcasting ? `On Air · ${formatTimecode(broadcastSec)}` : 'Sendung bereit'}
              </span>
            </div>
            <span aria-hidden="true" className="text-zinc-700">
              /
            </span>
            <div className="flex items-center gap-2 font-mono tabular-nums">
              {isRecording && (
                <span
                  className="inline-block h-2 w-2 rounded-full bg-[#E11D48] animate-pulse"
                  aria-hidden="true"
                />
              )}
              <span className={isRecording ? 'text-white font-medium' : 'text-zinc-400'}>
                {isRecording ? `Aufnahme · ${formatTimecode(recordingSec)}` : 'Recorder bereit'}
              </span>
            </div>
          </div>
        </div>

        {audioError && (
          <div
            role="alert"
            className="mb-8 flex items-center justify-between gap-4 border border-[#E11D48]/50 bg-[#E11D48]/10 px-5 py-3.5 text-sm text-zinc-100"
          >
            <span>{audioError}</span>
            <button
              type="button"
              onClick={() => setAudioError(null)}
              className="shrink-0 text-xs font-medium text-zinc-300 underline hover:text-white"
            >
              Schließen
            </button>
          </div>
        )}

        {/* Main Studio Console Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 8 cols: Signal Monitor + Hardware Transport & Filter Desk */}
          <div className="flex flex-col justify-between border border-white/10 bg-[#0D0D10] p-6 lg:col-span-8">
            {/* Top Toolbar */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              {/* Source Segmented Control */}
              <div className="flex items-center gap-1 bg-[#16161A] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setSourceMode('synth');
                    if (isAudioRunning) startAudioEngine('synth');
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    sourceMode === 'synth'
                      ? 'bg-[#F4F4F5] text-[#050505]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Activity className="h-3.5 w-3.5" />
                  808-Electro-Signal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSourceMode('mic');
                    if (isAudioRunning) startAudioEngine('mic');
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    sourceMode === 'mic'
                      ? 'bg-[#F4F4F5] text-[#050505]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Mic className="h-3.5 w-3.5" />
                  Mixer / Line-In
                </button>
              </div>

              {/* Visualizer Switch */}
              <div className="flex items-center gap-1 bg-[#16161A] p-1">
                <button
                  type="button"
                  onClick={() => setVisualizerMode('spectrum')}
                  className={`px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    visualizerMode === 'spectrum'
                      ? 'bg-zinc-800 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Spektrum 64-Band
                </button>
                <button
                  type="button"
                  onClick={() => setVisualizerMode('waveform')}
                  className={`px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    visualizerMode === 'waveform'
                      ? 'bg-zinc-800 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Oszilloskop
                </button>
              </div>
            </div>

            {/* Real-time Audio Analyzer Canvas */}
            <div className="relative overflow-hidden border border-white/10 bg-[#09090B]">
              <canvas
                ref={canvasRef}
                className="block h-[230px] w-full sm:h-[260px]"
                aria-label="Echtzeit Audio-Spektrumanalyse"
              />
              <div className="flex items-center justify-between border-t border-white/10 bg-[#0B0B0E] px-4 py-2.5 font-mono text-xs text-zinc-400 tabular-nums">
                <span>
                  {sourceMode === 'synth'
                    ? `Internes 808-Pattern · ${bpm} BPM · Step ${String(currentStep + 1).padStart(2, '0')}/16`
                    : 'Direkteingang · 48 kHz unkomprimiert'}
                </span>
                <span>Pegel: {peakDb.toFixed(1)} dBFS</span>
              </div>
            </div>

            {/* Master VU Bar */}
            <div className="mt-4">
              <div className="h-1.5 w-full overflow-hidden bg-zinc-900">
                <div
                  className="h-full transition-[width] duration-75"
                  style={{
                    width: `${meterPercentage}%`,
                    backgroundColor: peakDb > -6 ? '#E11D48' : '#F4F4F5',
                  }}
                />
              </div>
            </div>

            {/* Hardware Controls Row */}
            <div className="mt-6 grid grid-cols-1 gap-6 border-t border-white/10 pt-6 sm:grid-cols-2 xl:grid-cols-4">
              <div>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <label htmlFor="studio-cutoff" className="text-zinc-400">
                    Low-Pass Filter
                  </label>
                  <span className="font-mono text-zinc-200 tabular-nums">{cutoffHz} Hz</span>
                </div>
                <input
                  id="studio-cutoff"
                  type="range"
                  min={180}
                  max={12000}
                  step={20}
                  value={cutoffHz}
                  onChange={(e) => setCutoffHz(Number(e.target.value))}
                  className="studio-slider w-full"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <label htmlFor="studio-res" className="text-zinc-400">
                    Resonanz (Q)
                  </label>
                  <span className="font-mono text-zinc-200 tabular-nums">{resonance.toFixed(1)}</span>
                </div>
                <input
                  id="studio-res"
                  type="range"
                  min={0.5}
                  max={12}
                  step={0.1}
                  value={resonance}
                  onChange={(e) => setResonance(Number(e.target.value))}
                  className="studio-slider w-full"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <label htmlFor="studio-bpm" className="text-zinc-400">
                    Clock Tempo
                  </label>
                  <span className="font-mono text-zinc-200 tabular-nums">{bpm} BPM</span>
                </div>
                <input
                  id="studio-bpm"
                  type="range"
                  min={104}
                  max={145}
                  step={1}
                  value={bpm}
                  onChange={(e) => setBpm(Number(e.target.value))}
                  className="studio-slider w-full"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <label htmlFor="studio-gain" className="text-zinc-400">
                    Master Monitor
                  </label>
                  <span className="font-mono text-zinc-200 tabular-nums">
                    {isMuted ? 'Stumm' : `${Math.round(masterGain * 100)} %`}
                  </span>
                </div>
                <input
                  id="studio-gain"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={masterGain}
                  onChange={(e) => {
                    setIsMuted(false);
                    setMasterGain(Number(e.target.value));
                  }}
                  className="studio-slider w-full"
                />
              </div>
            </div>

            {/* Primary Transport Bar */}
            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
              <button
                type="button"
                onClick={() => (isAudioRunning ? stopAudioEngine() : startAudioEngine(sourceMode))}
                className={`flex min-h-[44px] items-center gap-2.5 px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isAudioRunning
                    ? 'bg-zinc-800 text-white hover:bg-zinc-700'
                    : 'bg-[#F4F4F5] text-[#050505] hover:bg-white'
                }`}
              >
                {isAudioRunning ? (
                  <>
                    <Square className="h-4 w-4 fill-current" />
                    Signal stoppen
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    Audio starten
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={toggleRecording}
                className={`flex min-h-[44px] items-center gap-2.5 px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isRecording
                    ? 'bg-[#E11D48] text-white hover:bg-[#BE123C]'
                    : 'border border-white/20 bg-transparent text-white hover:border-[#E11D48] hover:text-white'
                }`}
              >
                {isRecording ? (
                  <>
                    <Square className="h-4 w-4 fill-current" />
                    Aufnahme stoppen ({formatTimecode(recordingSec)})
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" />
                    Live aufnehmen
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={toggleBroadcast}
                className={`flex min-h-[44px] items-center gap-2.5 px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isBroadcasting
                    ? 'bg-[#E11D48] text-white hover:bg-[#BE123C]'
                    : 'border border-white/20 bg-transparent text-zinc-200 hover:border-white/50 hover:text-white'
                }`}
              >
                <Radio className="h-4 w-4" />
                {isBroadcasting ? 'Broadcast beenden' : 'Live streamen'}
              </button>

              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                className="ml-auto flex min-h-[44px] items-center gap-2 border border-white/15 px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/40 hover:text-white whitespace-nowrap shrink-0"
                aria-label={isMuted ? 'Ton einschalten' : 'Stummschalten'}
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                {isMuted ? 'Stumm' : 'Monitor aktiv'}
              </button>
            </div>
          </div>

          {/* Right 4 cols: Stream Ingest Config & Session Name */}
          <div className="flex flex-col justify-between border border-white/10 bg-[#0D0D10] p-6 lg:col-span-4">
            <div>
              <div className="mb-5 flex items-center gap-2 border-b border-white/10 pb-4">
                <Sliders className="h-4 w-4 text-zinc-400" />
                <h3 className="text-base font-semibold text-white">Stream-Ausgang &amp; Routing</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="session-name" className="mb-1.5 block text-xs text-zinc-400">
                    Titel der Live-Session
                  </label>
                  <input
                    id="session-name"
                    type="text"
                    value={sessionTitle}
                    onChange={(e) => setSessionTitle(e.target.value)}
                    placeholder="z. B. PSI49NET Studio Jam #14"
                    className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-[#E11D48]"
                  />
                </div>

                <div>
                  <span className="mb-1.5 block text-xs text-zinc-400">Broadcast-Ziel</span>
                  <div className="grid grid-cols-3 gap-1 bg-[#16161A] p-1">
                    {(
                      [
                        { id: 'youtube', label: 'YouTube' },
                        { id: 'icecast', label: 'Icecast' },
                        { id: 'custom', label: 'RTMP' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handlePlatformChange(item.id)}
                        className={`py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                          streamPlatform === item.id
                            ? 'bg-[#F4F4F5] text-[#050505]'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="rtmp-server" className="mb-1.5 block text-xs text-zinc-400">
                    Ingest-URL / Server
                  </label>
                  <input
                    id="rtmp-server"
                    type="text"
                    value={rtmpUrl}
                    onChange={(e) => setRtmpUrl(e.target.value)}
                    className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 font-mono text-xs text-zinc-200 focus:border-[#E11D48]"
                  />
                </div>

                <div>
                  <label htmlFor="stream-key" className="mb-1.5 block text-xs text-zinc-400">
                    Stream-Schlüssel (lokal im Browser)
                  </label>
                  <div className="flex border border-white/15 bg-[#050505] focus-within:border-[#E11D48]">
                    <input
                      id="stream-key"
                      type={showStreamKey ? 'text' : 'password'}
                      value={streamKey}
                      onChange={(e) => setStreamKey(e.target.value)}
                      placeholder="xxxx-xxxx-xxxx-xxxx"
                      className="w-full bg-transparent px-3.5 py-2.5 font-mono text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowStreamKey((v) => !v)}
                      className="px-3 text-zinc-400 hover:text-white"
                      aria-label={showStreamKey ? 'Schlüssel verbergen' : 'Schlüssel anzeigen'}
                    >
                      {showStreamKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs text-zinc-400">Audio-Format</span>
                  <div className="grid grid-cols-2 gap-1 bg-[#16161A] p-1">
                    <button
                      type="button"
                      onClick={() => setStreamQuality('320k')}
                      className={`py-2 font-mono text-xs transition-colors ${
                        streamQuality === '320k'
                          ? 'bg-zinc-800 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Opus 320 kbps
                    </button>
                    <button
                      type="button"
                      onClick={() => setStreamQuality('flac')}
                      className={`py-2 font-mono text-xs transition-colors ${
                        streamQuality === 'flac'
                          ? 'bg-zinc-800 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      48 kHz Lossless
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={handleCopyEmbed}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 border border-white/20 bg-transparent px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/50 hover:text-white"
              >
                {copiedEmbed ? (
                  <>
                    <Check className="h-4 w-4 text-[#E11D48]" />
                    Embed-Code kopiert
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Player-Embed-Code kopieren
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Recorded Live Sessions Archive */}
        <div className="mt-8 border border-white/10 bg-[#0D0D10] p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-white">
              Aufgenommene Live-Sessions ({recordings.length})
            </h3>
            <p className="text-xs text-zinc-400">
              Direkt im Browser mitgeschnittene Audio-Master zum sofortigen Anhören und Exportieren
            </p>
          </div>

          {recordings.length === 0 ? (
            <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-5 text-sm text-zinc-400 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <MicOff className="h-4 w-4 shrink-0 text-zinc-500" />
                <span>
                  Noch kein Mitschnitt vorhanden. Starte das Audio-Signal und klicke auf „Live
                  aufnehmen“, um deine erste Live-Session direkt aufzuzeichnen.
                </span>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-white/10 border-t border-white/10">
              {recordings.map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{rec.title}</p>
                    <p className="mt-1 font-mono text-xs text-zinc-400 tabular-nums">
                      {rec.createdAt} Uhr · {formatTimecode(rec.durationSec)} ·{' '}
                      {formatBytes(rec.sizeBytes)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <audio controls src={rec.blobUrl} className="h-9 max-w-full sm:w-72" />
                    <a
                      href={rec.blobUrl}
                      download={`${rec.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.webm`}
                      className="flex min-h-[40px] items-center gap-2 border border-white/20 px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white hover:text-white whitespace-nowrap shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </a>
                    <button
                      type="button"
                      onClick={() => deleteRecording(rec.id)}
                      className="flex min-h-[40px] items-center justify-center border border-white/15 px-3 text-zinc-400 transition-colors hover:border-[#E11D48] hover:text-[#E11D48]"
                      aria-label="Aufnahme löschen"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
