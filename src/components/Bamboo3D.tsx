import { useEffect, useRef } from 'react';

interface Bamboo3DProps {
  density?: number;
  className?: string;
}

// 轻量"3D 竹林"视差效果（用多层 SVG + CSS transform 模拟）
// 真实 3D 用 Three.js（需安装 three 依赖）；此版本零依赖

export default function Bamboo3D({ density = 30, className = '' }: Bamboo3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const layersRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      layersRef.current.forEach((layer, i) => {
        if (!layer) return;
        const depth = (i + 1) * 8;
        const tx = -x * depth;
        const ty = -y * depth * 0.5;
        layer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      });
    };

    el.addEventListener('mousemove', handleMouseMove);
    return () => el.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const generateBamboos = (count: number, layer: number) => {
    return Array.from({ length: count }).map((_, i) => {
      const x = (i / count) * 100 + Math.random() * 2;
      const h = 60 + Math.random() * 40;
      const sway = Math.random() * 4;
      return (
        <div
          key={`${layer}-${i}`}
          className="absolute bottom-0"
          style={{
            left: `${x}%`,
            height: `${h}%`,
            width: layer === 0 ? '4px' : layer === 1 ? '3px' : '2px',
            transform: `rotate(${-1 + Math.random() * 2}deg)`,
            animation: `bambooSway ${4 + Math.random() * 2}s ease-in-out infinite`,
            animationDelay: `${Math.random() * 2}s`,
            ['--sway' as any]: `${sway}deg`,
          }}
        >
          <div 
            className="w-full h-full rounded-full"
            style={{
              background: layer === 0 
                ? 'linear-gradient(to right, #4a7a4a, #5a8a5a, #4a7a4a)' 
                : layer === 1
                ? 'linear-gradient(to right, #5a8a5a, #6a9a6a, #5a8a5a)'
                : 'linear-gradient(to right, #6a9a6a, #88aa88, #6a9a6a)',
            }}
          />
        </div>
      );
    });
  };

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      {/* 远景天空 */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, #d8e4d8 0%, #c8d8c8 50%, #b8c8b0 100%)',
        }}
      />
      
      {/* 三层竹子视差 */}
      {[0, 1, 2].map(layer => (
        <div
          key={layer}
          ref={(el) => { if (el) layersRef.current[layer] = el; }}
          className="absolute inset-0 transition-transform duration-200 ease-out"
          style={{
            opacity: layer === 0 ? 0.4 : layer === 1 ? 0.7 : 1,
            zIndex: layer + 1,
          }}
        >
          {generateBamboos(density + layer * 5, layer)}
        </div>
      ))}

      {/* 远山剪影 */}
      <svg 
        className="absolute bottom-0 left-0 w-full" 
        height="40%" 
        viewBox="0 0 1000 200" 
        preserveAspectRatio="none"
      >
        <path 
          d="M 0 200 L 0 100 L 200 60 L 400 90 L 600 40 L 800 80 L 1000 50 L 1000 200 Z"
          fill="rgba(31, 31, 31, 0.15)"
        />
      </svg>

      <style>{`
        @keyframes bambooSway {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(var(--sway)); }
        }
      `}</style>
    </div>
  );
}
