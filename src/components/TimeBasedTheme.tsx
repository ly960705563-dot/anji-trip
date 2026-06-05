import { useEffect, useState } from 'react';
import { storage } from '../utils/storage';

type TimeOfDay = 'dawn' | 'morning' | 'noon' | 'evening' | 'night';

const TIME_THEMES: Record<TimeOfDay, {
  label: string;
  icon: string;
  gradient: string;
  textColor: string;
  accentColor: string;
  cardBg: string;
}> = {
  dawn: {
    label: '拂晓',
    icon: '🌅',
    gradient: 'linear-gradient(135deg, #fce8d4 0%, #f5d4b0 100%)',
    textColor: '#4a4a4a',
    accentColor: '#c4854a',
    cardBg: '#faf8f5',
  },
  morning: {
    label: '清晨',
    icon: '☀',
    gradient: 'linear-gradient(135deg, #e8f0e8 0%, #d4e4d4 100%)',
    textColor: '#1f1f1f',
    accentColor: '#5a8a5a',
    cardBg: '#faf8f5',
  },
  noon: {
    label: '正午',
    icon: '🌞',
    gradient: 'linear-gradient(135deg, #faf8f5 0%, #f0ece2 100%)',
    textColor: '#1f1f1f',
    accentColor: '#6a9a8a',
    cardBg: '#faf8f5',
  },
  evening: {
    label: '暮色',
    icon: '🌇',
    gradient: 'linear-gradient(135deg, #f8d4b8 0%, #e8a888 100%)',
    textColor: '#1f1f1f',
    accentColor: '#b85656',
    cardBg: '#faf8f5',
  },
  night: {
    label: '夜深',
    icon: '🌙',
    gradient: 'linear-gradient(135deg, #2a3a4a 0%, #1a2a3a 100%)',
    textColor: '#faf8f5',
    accentColor: '#6a9a8a',
    cardBg: 'rgba(250, 248, 245, 0.95)',
  },
};

function getTimeOfDay(): TimeOfDay {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 7) return 'dawn';
  if (hour >= 7 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 14) return 'noon';
  if (hour >= 14 && hour < 18) return 'evening';
  return 'night';
}

const ORDER: TimeOfDay[] = ['dawn', 'morning', 'noon', 'evening', 'night'];

export default function TimeBasedTheme() {
  const [current, setCurrent] = useState<TimeOfDay>('morning');

  const applyTheme = (t: TimeOfDay) => {
    const theme = TIME_THEMES[t];
    const root = document.documentElement;
    root.style.setProperty('--theme-gradient', theme.gradient);
    root.style.setProperty('--theme-text', theme.textColor);
    root.style.setProperty('--theme-accent', theme.accentColor);
    root.style.setProperty('--theme-card-bg', theme.cardBg);
    root.dataset.time = t;
    // 让顶部的"天空"色条反映当前时辰（低强度叠加，不破坏整体风格）
    const sky = document.getElementById('time-theme-sky');
    if (sky) sky.style.background = theme.gradient;
  };

  useEffect(() => {
    const manual = storage.get<TimeOfDay | 'auto'>('time_theme', 'auto');
    const initial: TimeOfDay = manual === 'auto' ? getTimeOfDay() : manual;
    setCurrent(initial);
    applyTheme(initial);
  }, []);

  const cycle = () => {
    const idx = ORDER.indexOf(current);
    const next = ORDER[(idx + 1) % ORDER.length];
    setCurrent(next);
    applyTheme(next);
    storage.set('time_theme', next);
  };

  const t = TIME_THEMES[current];

  return (
    <>
      <div
        id="time-theme-sky"
        aria-hidden
        className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none transition-[background] duration-700"
      />
      <button
        onClick={cycle}
        className="fixed bottom-6 left-32 z-40 h-10 pl-2.5 pr-3 rounded-full bg-paper border border-ink/10 shadow-subtle hover:shadow-card transition-all hover:scale-105 flex items-center gap-1.5 group"
        style={{ color: t.accentColor }}
        aria-label="切换时辰主题"
        title={`当前：${t.label} - 点击切换下一个时辰`}
      >
        <span
          className="w-6 h-6 rounded-full flex items-center justify-center text-sm transition-transform group-hover:rotate-12"
          style={{ background: t.gradient }}
        >
          {t.icon}
        </span>
        <span className="text-[11px] font-serif text-ink-light/80 tracking-wider">
          {t.label}
        </span>
      </button>
    </>
  );
}

export { TIME_THEMES, getTimeOfDay };
