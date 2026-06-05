import { useEffect, useState, useRef } from 'react';
import { Sunrise, Sun, Sunset, Moon } from 'lucide-react';

interface ScrollChapter {
  id: string;
  time: string;
  label: string;
  icon: typeof Sunrise;
  sectionId: string;
  color: string;
}

const chapters: ScrollChapter[] = [
  { id: 'morning-start', time: '08:00', label: '晨·出发', icon: Sunrise, sectionId: 'hero', color: '#6a9a8a' },
  { id: 'morning-raft', time: '10:30', label: '激流·漂', icon: Sun, sectionId: 'trip-overview', color: '#5a8a5a' },
  { id: 'afternoon-rest', time: '15:00', label: '午后·休', icon: Sun, sectionId: 'culture', color: '#c4854a' },
  { id: 'evening-sunset', time: '19:00', label: '暮·日落', icon: Sunset, sectionId: 'fun-facts', color: '#b85656' },
  { id: 'night-stay', time: '20:00', label: '夜·归', icon: Moon, sectionId: 'stories', color: '#4a4a4a' },
  { id: 'next-day', time: '次日 08:00', label: '晨·徒步', icon: Sunrise, sectionId: 'tips', color: '#5a8a5a' },
];

export default function Scrollytelling() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      // 总进度
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;
      setScrollProgress(Math.min(100, Math.max(0, progress)));

      // 当前章节
      let current = 0;
      for (let i = 0; i < chapters.length; i++) {
        const el = document.getElementById(chapters[i].sectionId);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight / 2) {
            current = i;
          }
        }
      }
      setActiveIdx(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* 时辰刻度尺（桌面端） */}
      <div className="hidden lg:block fixed left-8 top-1/2 -translate-y-1/2 z-30 pointer-events-none">
        <div className="relative pointer-events-auto">
          {/* 进度线 */}
          <div className="absolute left-3 top-0 bottom-0 w-px bg-ink/10" />
          <div 
            className="absolute left-3 top-0 w-px bg-gradient-to-b from-moss via-water to-plum transition-all duration-500"
            style={{ height: `${scrollProgress}%` }}
          />
          
          {/* 章节节点 */}
          <div className="space-y-12">
            {chapters.map((ch, idx) => {
              const Icon = ch.icon;
              const isActive = idx === activeIdx;
              return (
                <button
                  key={ch.id}
                  onClick={() => scrollToSection(ch.sectionId)}
                  className="flex items-center gap-3 group transition-all duration-300"
                  aria-label={`跳到 ${ch.label}`}
                >
                  <div 
                    className={`relative w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                      isActive 
                        ? 'bg-paper scale-110 shadow-card' 
                        : 'bg-paper/50 scale-100'
                    }`}
                    style={{ 
                      borderColor: ch.color,
                      boxShadow: isActive ? `0 0 0 4px ${ch.color}20` : 'none'
                    }}
                  >
                    {isActive ? (
                      <Icon size={10} style={{ color: ch.color }} />
                    ) : (
                      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: ch.color, opacity: 0.5 }} />
                    )}
                  </div>
                  <div className={`text-left transition-all duration-300 ${isActive ? 'opacity-100 translate-x-0' : 'opacity-40 -translate-x-2'}`}>
                    <p className="text-[10px] font-serif" style={{ color: ch.color }}>{ch.time}</p>
                    <p className="text-sm font-serif text-ink whitespace-nowrap">{ch.label}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 移动端：底部时间标尺 */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-paper/95 backdrop-blur-md border-t border-ink/5">
        <div className="flex items-center justify-between px-4 py-2.5">
          <div className="flex items-center gap-2">
            {(() => {
              const Icon = chapters[activeIdx].icon;
              return <Icon size={14} style={{ color: chapters[activeIdx].color }} />;
            })()}
            <div>
              <p className="text-[10px] font-serif" style={{ color: chapters[activeIdx].color }}>
                {chapters[activeIdx].time}
              </p>
              <p className="text-sm font-serif text-ink">{chapters[activeIdx].label}</p>
            </div>
          </div>
          <div className="text-[10px] font-serif text-ink-light/50">
            {Math.round(scrollProgress)}%
          </div>
        </div>
        <div className="h-0.5 bg-ink/5">
          <div 
            className="h-full bg-gradient-to-r from-moss to-plum transition-all duration-300"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </div>
    </>
  );
}
