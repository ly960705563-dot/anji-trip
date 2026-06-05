import { useEffect, useState } from 'react';

export default function LoadingScreen() {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // 检查是否已显示过
    if (sessionStorage.getItem('loading_shown')) {
      setVisible(false);
      return;
    }

    const fadeTimer = setTimeout(() => setFadeOut(true), 1800);
    const hideTimer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem('loading_shown', '1');
    }, 2400);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div 
      className={`fixed inset-0 z-[100] bg-paper flex items-center justify-center transition-opacity duration-700 ${
        fadeOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="text-center">
        <svg width="180" height="120" viewBox="0 0 180 120" className="mx-auto">
          {/* 笔触 1：横 */}
          <path 
            d="M 20 60 L 160 60" 
            stroke="#1f1f1f" 
            strokeWidth="3" 
            strokeLinecap="round"
            fill="none"
            style={{
              strokeDasharray: 200,
              strokeDashoffset: 200,
              animation: 'drawHorizontal 1s ease-out 0.1s forwards',
            }}
          />
          {/* 笔触 2：撇 */}
          <path 
            d="M 90 30 Q 80 60 50 90" 
            stroke="#1f1f1f" 
            strokeWidth="3" 
            strokeLinecap="round"
            fill="none"
            style={{
              strokeDasharray: 100,
              strokeDashoffset: 100,
              animation: 'drawStroke 0.6s ease-out 0.7s forwards',
            }}
          />
          {/* 笔触 3：捺 */}
          <path 
            d="M 90 30 Q 100 60 130 90" 
            stroke="#1f1f1f" 
            strokeWidth="3" 
            strokeLinecap="round"
            fill="none"
            style={{
              strokeDasharray: 100,
              strokeDashoffset: 100,
              animation: 'drawStroke 0.6s ease-out 1.0s forwards',
            }}
          />
          {/* 印章 */}
          <rect 
            x="120" y="80" width="22" height="22" 
            fill="#b85656" 
            opacity="0"
            style={{
              animation: 'fadeInStamp 0.4s ease-out 1.5s forwards',
            }}
          />
          <text 
            x="131" y="95" 
            fontSize="10" 
            fill="#faf8f5" 
            textAnchor="middle" 
            fontFamily="serif"
            opacity="0"
            style={{
              animation: 'fadeInStamp 0.4s ease-out 1.5s forwards',
            }}
          >安</text>
        </svg>
        <p 
          className="font-serif text-sm text-ink-light/50 mt-4"
          style={{
            opacity: 0,
            animation: 'fadeInText 0.5s ease-out 1.6s forwards',
          }}
        >
          安且吉兮 · 水墨竹海
        </p>
      </div>
      <style>{`
        @keyframes drawHorizontal {
          to { stroke-dashoffset: 0; }
        }
        @keyframes drawStroke {
          to { stroke-dashoffset: 0; }
        }
        @keyframes fadeInStamp {
          to { opacity: 1; }
        }
        @keyframes fadeInText {
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
