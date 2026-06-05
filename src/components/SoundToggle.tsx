import { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Wind, Droplets, Bird, Music } from 'lucide-react';

type Scene = 'wind' | 'stream' | 'birds' | 'silence';

interface SoundConfig {
  type: OscillatorType;
  baseFreq: number;
  modulationFreq: number;
  modulationDepth: number;
  noiseAmount: number;
  filterFreq: number;
}

const SCENES: Record<Scene, { label: string; icon: typeof Wind; config: SoundConfig }> = {
  wind: {
    label: '竹林风',
    icon: Wind,
    config: { type: 'sawtooth', baseFreq: 80, modulationFreq: 0.3, modulationDepth: 30, noiseAmount: 0.5, filterFreq: 800 },
  },
  stream: {
    label: '溪流',
    icon: Droplets,
    config: { type: 'sine', baseFreq: 200, modulationFreq: 5, modulationDepth: 80, noiseAmount: 0.7, filterFreq: 2000 },
  },
  birds: {
    label: '晨鸟',
    icon: Bird,
    config: { type: 'triangle', baseFreq: 1500, modulationFreq: 0.8, modulationDepth: 500, noiseAmount: 0.1, filterFreq: 4000 },
  },
  silence: {
    label: '静音',
    icon: VolumeX,
    config: { type: 'sine', baseFreq: 0, modulationFreq: 0, modulationDepth: 0, noiseAmount: 0, filterFreq: 0 },
  },
};

export default function SoundToggle() {
  const [playing, setPlaying] = useState(false);
  const [scene, setScene] = useState<Scene>('wind');
  const [open, setOpen] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<{ osc?: OscillatorNode; gain?: GainNode; lfo?: OscillatorNode; lfoGain?: GainNode; noise?: AudioBufferSourceNode; noiseGain?: GainNode; filter?: BiquadFilterNode }>({});

  const startSound = (s: Scene) => {
    stopSound();
    if (s === 'silence') return;

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const cfg = SCENES[s].config;
      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.0;
      masterGain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 0.5);
      masterGain.connect(ctx.destination);

      // 噪声（生成白噪声 buffer）
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;
      const noiseGain = ctx.createGain();
      noiseGain.gain.value = cfg.noiseAmount * 0.3;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cfg.filterFreq;
      noise.connect(noiseGain);
      noiseGain.connect(filter);
      filter.connect(masterGain);
      noise.start();

      // 主振荡器
      const osc = ctx.createOscillator();
      osc.type = cfg.type;
      osc.frequency.value = cfg.baseFreq;
      const gain = ctx.createGain();
      gain.gain.value = 0.2;

      // LFO 调制
      const lfo = ctx.createOscillator();
      lfo.frequency.value = cfg.modulationFreq;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = cfg.modulationDepth;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start();
      lfo.start();

      nodesRef.current = { osc, gain, lfo, lfoGain, noise, noiseGain, filter };
    } catch (e) {
      console.warn('Web Audio not supported', e);
    }
  };

  const stopSound = () => {
    const ctx = audioCtxRef.current;
    if (ctx) {
      try {
        const master = ctx.destination;
        ctx.close();
      } catch {}
      audioCtxRef.current = null;
    }
    nodesRef.current = {};
  };

  useEffect(() => {
    if (playing) startSound(scene);
    else stopSound();
    return () => stopSound();
  }, [playing, scene]);

  useEffect(() => {
    return () => stopSound();
  }, []);

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 lg:left-auto lg:translate-x-0 lg:right-32 z-40 flex flex-col items-end gap-2">
      {open && (
        <div className="bg-paper border border-ink/10 rounded-2xl shadow-card p-2 animate-fadeIn">
          <div className="grid grid-cols-2 gap-1">
            {(Object.keys(SCENES) as Scene[]).map(s => {
              const SceneIcon = SCENES[s].icon;
              return (
                <button
                  key={s}
                  onClick={() => { setScene(s); if (s === 'silence') setPlaying(false); else setPlaying(true); }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-serif transition-all ${
                    scene === s && (s === 'silence' || playing)
                      ? 'bg-moss/10 text-moss'
                      : 'text-ink-light/70 hover:bg-ink/5'
                  }`}
                >
                  <SceneIcon size={12} />
                  {SCENES[s].label}
                </button>
              );
            })}
          </div>
        </div>
      )}
      
      <button
        onClick={() => setOpen(o => !o)}
        className={`w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-all ${
          playing ? 'bg-moss text-paper' : 'bg-paper border border-ink/10 text-ink-light/70'
        }`}
        aria-label="声音设置"
      >
        {playing ? <Volume2 size={16} /> : <Music size={16} />}
        {playing && (
          <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-moss opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-moss" />
          </span>
        )}
      </button>
    </div>
  );
}
