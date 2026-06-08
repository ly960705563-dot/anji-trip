import { useState, useRef } from 'react';
import { Award, Sparkles, X, RotateCcw, Camera, Trash2, Upload } from 'lucide-react';
import { useStamps, StampData } from '../hooks/useStamps';

interface StampCollectionProps {
  showButton?: boolean;
}

export default function StampCollection({ showButton = true }: StampCollectionProps) {
  const { collected, hiddenCollected, lastCollected, reset, stamps, hiddenStamps, stampData, uploadStampPhoto, deleteStampPhoto } = useStamps();
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeStampId, setActiveStampId] = useState<string | null>(null);

  const totalCollected = collected.length;
  const totalHidden = hiddenCollected.length;
  const percentage = Math.round((totalCollected / stamps.length) * 100);

  const lastStamp = stamps.find(s => s.id === lastCollected) 
    || hiddenStamps.find(s => s.id === lastCollected);

  // 处理文件选择
  const handleFileSelect = async (id: string, file: File) => {
    setUploading(id);
    const result = await uploadStampPhoto(id, file);
    setUploading(null);
    if (!result.success) {
      alert(result.error || '上传失败');
    }
  };

  // 触发文件选择
  const triggerUpload = (id: string) => {
    setActiveStampId(id);
    fileInputRef.current?.click();
  };

  // 获取印章的照片 URL
  const getStampImageUrl = (id: string): string | undefined => {
    return stampData.find((s: StampData) => s.id === id)?.image_url;
  };

  return (
    <>
      {/* 隐藏的文件输入 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && activeStampId) {
            handleFileSelect(activeStampId, file);
          }
          e.target.value = '';
        }}
      />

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
                  已打卡 {totalCollected}/{stamps.length} 枚，{totalHidden > 0 && `含隐藏 ${totalHidden} 枚 · `}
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
                <h4 className="text-xs font-serif text-ink-light/50 mb-3 tracking-wider">十二景 · 上传照片打卡</h4>
                <div className="grid grid-cols-4 md:grid-cols-4 gap-3">
                  {stamps.map(stamp => {
                    const isCollected = collected.includes(stamp.id);
                    const imageUrl = getStampImageUrl(stamp.id);
                    const isUploading = uploading === stamp.id;
                    
                    return (
                      <div key={stamp.id} className="text-center">
                        <div 
                          className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center mb-2 transition-all relative overflow-hidden ${
                            isCollected 
                              ? 'bg-paper border-moss/30 shadow-card' 
                              : 'bg-ink/5 border-ink/10'
                          }`}
                          style={isCollected ? { 
                            boxShadow: `0 4px 12px ${stamp.color}20` 
                          } : {}}
                        >
                          {/* 已打卡：显示照片 */}
                          {isCollected && imageUrl ? (
                            <>
                              <img 
                                src={imageUrl} 
                                alt={stamp.name}
                                className="absolute inset-0 w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform"
                                onClick={() => setPreviewImage(imageUrl)}
                              />
                              {/* 删除按钮 */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (confirm('确认删除这张打卡照片？')) {
                                    deleteStampPhoto(stamp.id);
                                  }
                                }}
                                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-ink/60 text-paper flex items-center justify-center hover:bg-ink/80 transition-colors"
                              >
                                <Trash2 size={12} />
                              </button>
                            </>
                          ) : (
                            /* 未打卡：显示上传按钮 */
                            <>
                              <StampSVG 
                                type={stamp.id} 
                                color={isCollected ? stamp.color : '#cccccc'} 
                                size={32} 
                              />
                              <button
                                onClick={() => triggerUpload(stamp.id)}
                                disabled={isUploading}
                                className={`mt-2 px-2 py-1 rounded-lg text-[10px] font-serif flex items-center gap-1 transition-colors ${
                                  isUploading 
                                    ? 'bg-ink/10 text-ink-light/30' 
                                    : 'bg-moss/20 text-moss hover:bg-moss/30'
                                }`}
                              >
                                {isUploading ? (
                                  '上传中...'
                                ) : (
                                  <>
                                    <Camera size={10} />
                                    打卡
                                  </>
                                )}
                              </button>
                            </>
                          )}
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
                  <h4 className="text-xs font-serif text-ink-light/50 mb-3 tracking-wider">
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

      {/* 图片预览 */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-[60] bg-ink/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <img 
            src={previewImage} 
            alt="预览"
            className="max-w-full max-h-full rounded-lg shadow-2xl"
          />
          <button
            onClick={() => setPreviewImage(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-paper/80 text-ink flex items-center justify-center hover:bg-paper transition-colors"
          >
            <X size={20} />
          </button>
        </div>
      )}
    </>
  );
}

// 印章 SVG 组件
function StampSVG({ type, color, size = 40 }: { type: string; color: string; size?: number }) {
  const s = size;
  
  if (type === 'jiangjun') {
    // 漂流
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <path d="M8 28C8 28 12 24 20 24C28 24 32 28 32 28" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <path d="M12 32C12 32 16 28 20 28C24 28 28 32 28 32" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <circle cx="20" cy="16" r="6" stroke={color} strokeWidth="2"/>
        <path d="M20 10V6" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      </svg>
    );
  }
  if (type === 'baofu') {
    // 餐食
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <ellipse cx="20" cy="28" rx="12" ry="4" stroke={color} strokeWidth="2"/>
        <path d="M8 28V20C8 16 12 12 20 12C28 12 32 16 32 20V28" stroke={color} strokeWidth="2"/>
        <path d="M16 18H24" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <path d="M14 22H26" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      </svg>
    );
  }
  if (type === 'minsu') {
    // 民宿
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <path d="M6 20L20 8L34 20" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M10 20V32H30V20" stroke={color} strokeWidth="2" strokeLinejoin="round"/>
        <rect x="16" y="24" width="8" height="8" stroke={color} strokeWidth="2"/>
        <path d="M18 28H22" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      </svg>
    );
  }
  if (type === 'g318') {
    // 观景台
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="12" r="6" stroke={color} strokeWidth="2"/>
        <path d="M20 6V2" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <path d="M26 12H30" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <path d="M10 12H14" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <path d="M8 32L20 20L32 32" stroke={color} strokeWidth="2" strokeLinejoin="round"/>
        <path d="M4 36H36" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      </svg>
    );
  }
  if (type === 'farm') {
    // 百笋宴
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <path d="M20 8L24 16H16L20 8Z" stroke={color} strokeWidth="2" strokeLinejoin="round"/>
        <path d="M14 16C14 16 16 28 20 28C24 28 26 16 26 16" stroke={color} strokeWidth="2"/>
        <path d="M12 28H28" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <path d="M16 32H24" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      </svg>
    );
  }
  if (type === 'xiaohang') {
    // 溯溪
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <path d="M8 20C12 16 16 24 20 20C24 16 28 24 32 20" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <path d="M8 28C12 24 16 32 20 28C24 24 28 32 32 28" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <circle cx="20" cy="12" r="4" stroke={color} strokeWidth="2"/>
      </svg>
    );
  }
  if (type === 'shenlan') {
    // 深蓝计划
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <rect x="8" y="8" width="24" height="24" rx="4" stroke={color} strokeWidth="2"/>
        <circle cx="20" cy="20" r="6" stroke={color} strokeWidth="2"/>
        <path d="M20 14V20L24 24" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    );
  }
  if (type === 'hangzhou') {
    // 返杭
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <path d="M8 20H32" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <path d="M26 14L32 20L26 26" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="14" cy="20" r="4" stroke={color} strokeWidth="2"/>
      </svg>
    );
  }
  // 隐藏款
  if (type === 'yucun') {
    // 余村
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <path d="M20 8L32 32H8L20 8Z" stroke={color} strokeWidth="2" strokeLinejoin="round"/>
        <path d="M16 32V24H24V32" stroke={color} strokeWidth="2"/>
        <circle cx="20" cy="18" r="2" fill={color}/>
      </svg>
    );
  }
  if (type === 'midnight') {
    // 萤火
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <path d="M20 8V12" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <path d="M20 28V32" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <path d="M8 20H12" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <path d="M28 20H32" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <circle cx="20" cy="20" r="6" stroke={color} strokeWidth="2"/>
        <circle cx="20" cy="20" r="2" fill={color}/>
      </svg>
    );
  }
  if (type === 'earlybird') {
    // 云海
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <path d="M8 24C12 20 16 24 20 20C24 16 28 24 32 20" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <circle cx="20" cy="12" r="4" stroke={color} strokeWidth="2"/>
        <path d="M16 12L20 8L24 12" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    );
  }
  if (type === 'collector') {
    // 印章
    return (
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
        <rect x="10" y="10" width="20" height="20" rx="2" stroke={color} strokeWidth="2"/>
        <path d="M16 16L20 20L24 16" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M16 24H24" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      </svg>
    );
  }
  
  // 默认
  return (
    <svg width={s} height={s} viewBox="0 0 40 40" fill="none">
      <circle cx="20" cy="20" r="12" stroke={color} strokeWidth="2"/>
      <path d="M20 14V26" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <path d="M14 20H26" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}
