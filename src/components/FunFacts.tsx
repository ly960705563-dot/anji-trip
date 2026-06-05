import { useState, useEffect } from 'react';
import { CircleHelp, RotateCcw } from 'lucide-react';
import { funFacts } from '../data/culture';
import { FunFactIcon } from './FunFactIcons';

export default function FunFacts() {
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set());
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleCardClick = (id: string) => {
    setFlippedCards(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <section className="py-28 px-8">
      <div className="max-w-6xl mx-auto">
        <div className={`text-center mb-16 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <p className="text-xs text-ink-light/50 font-serif tracking-widest mb-2">FUN FACTS</p>
          <h2 className="font-serif text-4xl text-ink mb-3">你不知道的安吉</h2>
          <p className="text-ink-light/60 text-sm">点击卡片，揭开关于安吉的 6 个小秘密</p>
          <div className="w-16 h-px mx-auto mt-4 bg-gradient-to-r from-transparent via-moss/40 to-transparent" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {funFacts.map((fact, i) => {
            const isFlipped = flippedCards.has(fact.id);
            return (
              <div 
                key={fact.id}
                onClick={() => handleCardClick(fact.id)}
                className="relative h-72 cursor-pointer"
                style={{ 
                  perspective: '1200px',
                  animationDelay: `${i * 0.1}s`,
                }}
              >
                <div 
                  className="relative w-full h-full transition-transform duration-700"
                  style={{ 
                    transformStyle: 'preserve-3d',
                    transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                >
                  {/* 正面 */}
                  <div 
                    className="absolute inset-0 bg-paper border border-ink/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center hover:shadow-card hover:border-ink/20 transition-all duration-500"
                    style={{ backfaceVisibility: 'hidden' }}
                  >
                    <div className="mb-4">
                      <FunFactIcon type={fact.iconType} size={56} />
                    </div>
                    <h3 className="font-serif text-lg text-ink leading-relaxed">
                      {fact.title}
                    </h3>
                    <div className="mt-4 flex items-center gap-1.5 text-ink-light/40 text-xs">
                      <CircleHelp size={14} />
                      <span>点击揭晓</span>
                    </div>
                  </div>

                  {/* 背面 */}
                  <div 
                    className="absolute inset-0 rounded-2xl p-6 flex flex-col items-center justify-center text-center overflow-hidden"
                    style={{ 
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                      background: 'linear-gradient(135deg, #f5efe5 0%, #e8ddc8 50%, #c8d6c0 100%)',
                      boxShadow: 'inset 0 0 0 1px rgba(90, 138, 90, 0.3)'
                    }}
                  >
                    <div 
                      className="absolute -top-10 -right-10 w-28 h-28 rounded-full pointer-events-none"
                      style={{ background: 'radial-gradient(circle, rgba(90, 138, 90, 0.18) 0%, transparent 70%)' }}
                    />
                    <div 
                      className="absolute -bottom-12 -left-12 w-32 h-32 rounded-full pointer-events-none"
                      style={{ background: 'radial-gradient(circle, rgba(106, 154, 138, 0.15) 0%, transparent 70%)' }}
                    />
                    <p className="text-ink text-sm leading-relaxed relative z-10 font-serif tracking-wide">
                      {fact.description}
                    </p>
                    <div className="mt-4 flex items-center gap-1.5 text-moss text-xs relative z-10">
                      <RotateCcw size={14} />
                      <span>点击返回</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
