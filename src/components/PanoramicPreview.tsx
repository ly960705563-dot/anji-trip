import { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { attractions } from '../data/itinerary';

interface PanoramicPreviewProps {
  attractionId?: string;
  trigger?: React.ReactNode;
}

// 模拟全景图（用 Pannellum CDN 或本地多图拼接）
// 真实项目中应使用 EquirectangularProjection 图片 + Pannellum/Marzipano

export default function PanoramicPreview({ attractionId, trigger }: PanoramicPreviewProps) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(attractionId || attractions[0]?.id);
  const [rotation, setRotation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);

  const attraction = attractions.find(a => a.id === activeId);

  const handleStart = (clientX: number) => {
    setIsDragging(true);
    setStartX(clientX);
  };

  const handleMove = (clientX: number) => {
    if (!isDragging) return;
    const diff = clientX - startX;
    setRotation(r => r + diff * 0.3);
    setStartX(clientX);
  };

  const handleEnd = () => setIsDragging(false);

  const cycleAttraction = (dir: 'prev' | 'next') => {
    const idx = attractions.findIndex(a => a.id === activeId);
    const newIdx = dir === 'next' 
      ? (idx + 1) % attractions.length 
      : (idx - 1 + attractions.length) % attractions.length;
    setActiveId(attractions[newIdx].id);
    setRotation(0);
  };

  return (
    <>
      {trigger ? (
        <div onClick={() => setOpen(true)}>{trigger}</div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-water/10 text-water text-xs font-serif rounded-full hover:bg-water/15 transition-colors"
        >
          <Maximize2 size={12} />
          360° 预览
        </button>
      )}

      {open && attraction && (
        <div className="fixed inset-0 z-50 bg-ink/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-4xl bg-paper rounded-2xl overflow-hidden">
            <div className="p-4 flex items-center justify-between border-b border-ink/5">
              <div>
                <h3 className="font-serif text-lg text-ink">{attraction.name} · 360°</h3>
                <p className="text-xs text-ink-light/60">拖动以环顾四周</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => cycleAttraction('prev')}
                  className="p-2 rounded-full hover:bg-ink/5"
                  aria-label="上一个"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => cycleAttraction('next')}
                  className="p-2 rounded-full hover:bg-ink/5"
                  aria-label="下一个"
                >
                  <ChevronRight size={16} />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  className="p-2 rounded-full hover:bg-ink/5"
                  aria-label="关闭"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* 简易 3D 全景容器 */}
            <div 
              className="relative h-96 overflow-hidden cursor-grab active:cursor-grabbing select-none"
              style={{ 
                background: `linear-gradient(180deg, 
                  ${attraction.id === 'g318' ? '#fce4c8' : 
                    attraction.id === 'jiangjun' ? '#d4e4d4' : 
                    attraction.id === 'xiaohang' ? '#cce0d4' : '#e0e8e0'} 0%,
                  ${attraction.id === 'g318' ? '#e8a878' : 
                    attraction.id === 'jiangjun' ? '#88a888' : 
                    attraction.id === 'xiaohang' ? '#88a8a0' : '#a0b0a0'} 100%)` 
              }}
              onMouseDown={(e) => handleStart(e.clientX)}
              onMouseMove={(e) => handleMove(e.clientX)}
              onMouseUp={handleEnd}
              onMouseLeave={handleEnd}
              onTouchStart={(e) => handleStart(e.touches[0].clientX)}
              onTouchMove={(e) => handleMove(e.touches[0].clientX)}
              onTouchEnd={handleEnd}
            >
              <div 
                className="absolute inset-0 transition-transform"
                style={{ 
                  transform: `translateX(${rotation}px)`,
                  transitionDuration: isDragging ? '0ms' : '300ms',
                }}
              >
                {/* 用 SVG 模拟全景内容 */}
                <svg viewBox="0 0 1200 400" className="w-[200%] h-full" preserveAspectRatio="xMidYMid slice">
                  <defs>
                    <linearGradient id="panSky" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
                      <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                    </linearGradient>
                  </defs>
                  
                  {/* 远山 */}
                  <path d="M 0 280 L 100 220 L 200 250 L 300 200 L 400 240 L 500 180 L 600 230 L 700 210 L 800 250 L 900 200 L 1000 240 L 1100 220 L 1200 260 L 1200 400 L 0 400 Z" 
                        fill="rgba(31, 31, 31, 0.15)" />
                  <path d="M 0 320 L 150 280 L 300 300 L 450 260 L 600 290 L 750 270 L 900 300 L 1050 280 L 1200 310 L 1200 400 L 0 400 Z" 
                        fill="rgba(31, 31, 31, 0.25)" />
                  
                  {/* 中景竹/树 */}
                  {attraction.id === 'jiangjun' && (
                    <>
                      <line x1="100" y1="380" x2="100" y2="280" stroke="#5a8a5a" strokeWidth="3" />
                      <line x1="130" y1="380" x2="130" y2="270" stroke="#5a8a5a" strokeWidth="3" />
                      <line x1="180" y1="380" x2="180" y2="260" stroke="#5a8a5a" strokeWidth="3" />
                      {/* ... 更多竹子 */}
                    </>
                  )}
                  
                  {/* 地面 */}
                  <rect x="0" y="380" width="1200" height="20" fill="rgba(0,0,0,0.2)" />
                  
                  {/* 太阳/光晕 */}
                  <circle cx="300" cy="120" r="40" fill="rgba(255, 220, 150, 0.6)" />
                  <circle cx="300" cy="120" r="60" fill="rgba(255, 220, 150, 0.2)" />
                </svg>
              </div>

              {/* 中心点指示 */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                <div className="w-3 h-3 rounded-full bg-moss border-2 border-paper shadow-lg" />
              </div>

              {/* 提示 */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-ink/60 text-paper text-xs font-serif rounded-full pointer-events-none">
                拖动鼠标探索 ↔
              </div>
            </div>

            <div className="p-4 bg-paper/95">
              <p className="text-sm text-ink font-serif mb-1">{attraction.name}</p>
              <p className="text-xs text-ink-light/60">{attraction.description}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
