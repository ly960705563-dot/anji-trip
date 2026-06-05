import { useState, useRef, useEffect } from 'react';
import { Globe } from 'lucide-react';
import { useLocale, LOCALES, Locale } from '../hooks/useLocale';

export default function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  const current = LOCALES.find(l => l.value === locale);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-serif text-ink-light/70 hover:text-ink hover:bg-ink/5 transition-colors"
        aria-label="切换语言"
      >
        <Globe size={12} />
        <span className="hidden md:inline">{current?.label}</span>
        <span className="md:hidden">{current?.flag}</span>
      </button>
      
      {open && (
        <div className="absolute right-0 top-full mt-2 w-36 bg-paper border border-ink/10 rounded-xl shadow-card overflow-hidden z-50 animate-fadeIn">
          {LOCALES.map(l => (
            <button
              key={l.value}
              onClick={() => { setLocale(l.value as Locale); setOpen(false); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-serif text-left transition-colors ${
                locale === l.value 
                  ? 'bg-moss/10 text-moss' 
                  : 'text-ink-light/80 hover:bg-ink/5'
              }`}
            >
              <span className="w-6 h-6 rounded-full bg-ink/5 flex items-center justify-center text-[10px]">{l.flag}</span>
              {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
