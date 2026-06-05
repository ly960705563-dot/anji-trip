import { useState } from 'react';
import { Award, Sparkles, X, RotateCcw } from 'lucide-react';
import { useStamps } from '../hooks/useStamps';

interface StampCollectionProps {
  showButton?: boolean;
}

export default function StampCollection({ showButton = true }: StampCollectionProps) {
  const { collected, hiddenCollected, lastCollected, reset, stamps, hiddenStamps, collect } = useStamps();
  const [open, setOpen] = useState(false);

  const totalCollected = collected.length;
  const totalHidden = hiddenCollected.length;
  const total = stamps.length + hiddenStamps.length;
  const percentage = Math.round((totalCollected / stamps.length) * 100);

  const lastStamp = stamps.find(s => s.id === lastCollected) 
    || hiddenStamps.find(s => s.id === lastCollected);

  return (
    <>
      {/* 浮动按钮 */}
      {showButton && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-ink text-paper shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center justify-center group"
          aria-label="查看印章收集"
        >
          <Award size={20} className="group-hover:rotate-12 transition-transform" />
          <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 rounded-full bg-plum text-paper text-[10px] font-serif flex items-center justify-center">
            {totalCollected}
          </span>
        </button>
      )}

      {/* 提示气泡（刚收集到一枚时） */}
      {lastStamp && !open && (
        <div className="fixed bottom-24 right-6 z-40 px-4 py-2.5 bg-ink text-paper rounded-lg shadow-lg flex items-center gap-2 animate-fadeIn">
          <Sparkles size={14} className="text-autumn" />
          <span className="text-xs font-serif">获得「{lastStamp.name}」印章</span>
        </div>
      )}

      {/* 抽屉 */}
      {open && (
        <div 
          className="fixed inset-0 z-50 bg-ink/30 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-6"
          onClick={() => setOpen(false)}
        >
          <div 
            className="w-full md:max-w-2xl max-h-[85vh] bg-paper rounded-t-2xl md:rounded-2xl overflow-hidden flex flex-col animate-fadeIn"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-6 border-b border-ink/5 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Award size={18} className="text-moss" />
                  <h3 className="font-serif text-xl text-ink">安吉印谱</h3>
                </div>
                <p className="text-xs text-ink-light/60">
                  已收集 {totalCollected}/{stamps.length} 枚，{totalHidden > 0 && `含隐藏 ${totalHidden} 枚 · `}
                  完成度 {percentage}%
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => { if (confirm('确认重置所有印章？')) reset(); }}
                  className="p-2 rounded-full hover:bg-ink/5 text-ink-light/50"
                  aria-label="重置印章"
                >
                  <RotateCcw size={16} />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  className="p-2 rounded-full hover:bg-ink/5 text-ink-light/60"
                  aria-label="关闭"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {/* 进度条 */}
              <div className="mb-6">
                <div className="h-1.5 bg-ink/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-moss to-water rounded-full transition-all duration-700"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>

              {/* 基础印章 */}
              <div className="mb-6">
                <h4 className="text-xs font-serif text-ink-light/50 mb-3 tracking-wider">十二景</h4>
                <div className="grid grid-cols-4 md:grid-cols-4 gap-3">
                  {stamps.map(stamp => {
                    const isCollected = collected.includes(stamp.id);
                    return (
                      <div key={stamp.id} className="text-center">
                        <div 
                          className={`aspect-square rounded-2xl border-2 flex items-center justify-center mb-2 transition-all ${
                            isCollected 
                              ? 'bg-paper border-moss/30 shadow-card' 
                              : 'bg-ink/5 border-ink/10'
                          }`}
                          style={isCollected ? { 
                            boxShadow: `0 4px 12px ${stamp.color}20` 
                          } : {}}
                        >
                          <StampSVG 
                            type={stamp.id} 
                            color={isCollected ? stamp.color : '#cccccc'} 
                            size={40} 
                          />
                        </div>
                        <p className={`text-xs font-serif ${isCollected ? 'text-ink' : 'text-ink-light/30'}`}>
                          {stamp.name}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 隐藏款 */}
              {hiddenCollected.length > 0 && (
                <div>
                  <h4 className="text-xs font-serif text-ink-light/50 mb-3 tracking-wider flex items-center gap-1">
                    <Sparkles size={11} className="text-autumn" />
                    隐藏款
                  </h4>
                  <div className="grid grid-cols-4 gap-3">
                    {hiddenStamps.map(stamp => {
                      const isCollected = hiddenCollected.includes(stamp.id);
                      return (
                        <div key={stamp.id} className="text-center">
                          <div 
                            className={`aspect-square rounded-2xl border-2 flex items-center justify-center mb-2 transition-all ${
                              isCollected 
                                ? 'bg-gradient-to-br from-autumn/10 to-plum/10 border-autumn/30 shadow-card' 
                                : 'bg-ink/5 border-ink/10'
                            }`}
                          >
                            <StampSVG 
                              type={stamp.id} 
                              color={isCollected ? '#c4854a' : '#cccccc'} 
                              size={40} 
                            />
                          </div>
                          <p className={`text-xs font-serif ${isCollected ? 'text-ink' : 'text-ink-light/30'}`}>
                            {stamp.name}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-ink/5 bg-paper/50">
              <button
                onClick={async () => {
                  const canvas = document.createElement('canvas');
                  canvas.width = 600;
                  canvas.height = 800;
                  const ctx = canvas.getContext('2d')!;
                  ctx.fillStyle = '#faf8f5';
                  ctx.fillRect(0, 0, 600, 800);
                  ctx.fillStyle = '#1f1f1f';
                  ctx.font = '32px serif';
                  ctx.textAlign = 'center';
                  ctx.fillText('我的安吉印谱', 300, 60);
                  ctx.font = '16px sans-serif';
                  ctx.fillStyle = '#4a4a4a';
                  ctx.fillText(`已完成 ${totalCollected}/${stamps.length}`, 300, 90);
                  ctx.fillText(`分享：${window.location.origin}`, 300, 760);
                  const link = document.createElement('a');
                  link.download = '安吉印谱.png';
                  link.href = canvas.toDataURL();
                  link.click();
                }}
                className="w-full py-3 bg-ink text-paper rounded-lg font-serif text-sm hover:bg-ink-light transition-colors"
              >
                生成长图分享
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// 简化的 SVG 印章图形
function StampSVG({ type, color, size }: { type: string; color: string; size: number }) {
  const s = size;
  const stroke = color;
  
  if (type === 'jiangjun' || type === 'xiaohang') {
    // 山水印章
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="20" r="18" stroke={stroke} strokeWidth="1" />
        <path d="M8 28 L14 18 L20 24 L26 14 L32 28 Z" fill={stroke} opacity="0.3" />
        <circle cx="28" cy="12" r="2" fill={stroke} />
      </svg>
    );
  }
  if (type === 'baofu' || type === 'farm') {
    // 食字印章
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <rect x="4" y="4" width="32" height="32" stroke={stroke} strokeWidth="1" />
        <text x="20" y="27" textAnchor="middle" fontSize="18" fill={stroke} fontFamily="serif">食</text>
      </svg>
    );
  }
  if (type === 'minsu') {
    // 屋檐印章
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="20" r="18" stroke={stroke} strokeWidth="1" />
        <path d="M10 22 L20 12 L30 22 L30 30 L10 30 Z" fill={stroke} opacity="0.3" />
        <rect x="17" y="24" width="6" height="6" fill={stroke} />
      </svg>
    );
  }
  if (type === 'g318') {
    // 太阳印章
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="20" r="18" stroke={stroke} strokeWidth="1" />
        <circle cx="20" cy="22" r="6" fill={stroke} opacity="0.5" />
        <line x1="20" y1="6" x2="20" y2="10" stroke={stroke} strokeWidth="1" />
        <line x1="20" y1="30" x2="20" y2="34" stroke={stroke} strokeWidth="1" />
        <line x1="6" y1="20" x2="10" y2="20" stroke={stroke} strokeWidth="1" />
        <line x1="30" y1="20" x2="34" y2="20" stroke={stroke} strokeWidth="1" />
      </svg>
    );
  }
  if (type === 'shenlan') {
    // 水波印章
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="20" r="18" stroke={stroke} strokeWidth="1" />
        <path d="M8 20 Q14 16 20 20 T32 20" stroke={stroke} strokeWidth="1.5" fill="none" />
        <path d="M8 26 Q14 22 20 26 T32 26" stroke={stroke} strokeWidth="1.5" fill="none" />
      </svg>
    );
  }
  if (type === 'hangzhou') {
    // 归字印章
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <rect x="4" y="4" width="32" height="32" stroke={stroke} strokeWidth="1" />
        <text x="20" y="27" textAnchor="middle" fontSize="18" fill={stroke} fontFamily="serif">归</text>
      </svg>
    );
  }
  if (type === 'yucun') {
    // 碑印章
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <rect x="4" y="4" width="32" height="32" stroke={stroke} strokeWidth="1" />
        <rect x="14" y="10" width="12" height="20" fill={stroke} opacity="0.3" />
      </svg>
    );
  }
  if (type === 'midnight') {
    // 萤火印章
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="20" r="18" stroke={stroke} strokeWidth="1" />
        <circle cx="14" cy="16" r="1.5" fill={stroke} />
        <circle cx="22" cy="22" r="2" fill={stroke} />
        <circle cx="28" cy="14" r="1" fill={stroke} />
        <circle cx="18" cy="26" r="1" fill={stroke} />
      </svg>
    );
  }
  if (type === 'earlybird') {
    // 云海印章
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="20" r="18" stroke={stroke} strokeWidth="1" />
        <path d="M8 22 Q12 18 16 22 T24 22 T32 22" stroke={stroke} strokeWidth="1" fill="none" />
        <path d="M8 28 Q12 24 16 28 T24 28 T32 28" stroke={stroke} strokeWidth="1" fill="none" />
      </svg>
    );
  }
  if (type === 'collector') {
    // 印章
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <rect x="4" y="4" width="32" height="32" stroke={stroke} strokeWidth="1" />
        <text x="20" y="27" textAnchor="middle" fontSize="18" fill={stroke} fontFamily="serif">全</text>
      </svg>
    );
  }
  // 默认
  return (
    <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
      <circle cx="20" cy="20" r="18" stroke={stroke} strokeWidth="1" />
    </svg>
  );
}
