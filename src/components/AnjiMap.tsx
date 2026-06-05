import { useState, useEffect, useRef } from 'react';
import { X, MapPin, Calendar, Clock, ExternalLink } from 'lucide-react';
import { attractions, Attraction } from '../data/itinerary';

interface AnjiMapProps {
  selectedDay?: number;
  activeAttractionId?: string | null;
  onAttractionClick?: (id: string) => void;
}

export default function AnjiMap({ selectedDay, activeAttractionId, onAttractionClick }: AnjiMapProps) {
  const [selectedMarker, setSelectedMarker] = useState<Attraction | null>(null);
  const [hoveredMarker, setHoveredMarker] = useState<string | null>(null);
  const [mapError, setMapError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredAttractions = selectedDay 
    ? attractions.filter(a => a.day === selectedDay)
    : attractions;

  const center = { lat: 30.5, lng: 119.62 };

  const buildAmapUrl = () => {
    const markers = filteredAttractions.map(a => {
      const coord = getAttractionCoord(a.id);
      return `${coord.lng},${coord.lat}`;
    }).join(',');
    
    return `https://uri.amap.com/marker?markers=${markers}&src=安吉攻略&coordinate=gaode&callnative=0`;
  };

  const getAttractionCoord = (id: string) => {
    const coords: Record<string, { lat: number; lng: number }> = {
      jiangjun: { lat: 30.4808, lng: 119.6215 },
      baofu: { lat: 30.4908, lng: 119.6315 },
      minsu: { lat: 30.4708, lng: 119.6515 },
      g318: { lat: 30.4308, lng: 119.5815 },
      farm: { lat: 30.4908, lng: 119.6215 },
      xiaohang: { lat: 30.5508, lng: 119.5015 },
      shenlan: { lat: 30.6208, lng: 119.6815 }
    };
    return coords[id] || center;
  };

  // 把 lat/lng 转换为地图容器的百分比位置（粗略投影）
  // 30.38–30.65 映射到 60%–40%（南→北更靠上）
  // 119.45–119.72 映射到 30%–70%
  const getMarkerStyle = (a: Attraction) => {
    const coord = getAttractionCoord(a.id);
    const latPct = ((30.65 - coord.lat) / (30.65 - 30.38)) * 60 + 20; // 20%–80%
    const lngPct = ((coord.lng - 119.45) / (119.72 - 119.45)) * 60 + 20; // 20%–80%
    return {
      left: `${Math.max(10, Math.min(90, lngPct))}%`,
      top: `${Math.max(10, Math.min(90, latPct))}%`,
    };
  };

  const handleMarkerClick = (a: Attraction) => {
    setSelectedMarker(a);
    onAttractionClick?.(a.id);
  };

  return (
    <div ref={containerRef} className="relative w-full h-full bg-paper rounded-2xl overflow-hidden">
      {!mapError ? (
        <div className="absolute inset-0 z-0">
          <iframe
            src={`https://uri.amap.com/region?view=map&center=${center.lng},${center.lat}&zoom=12&height=100%&width=100%`}
            className="w-full h-full border-0"
            title="安吉地图"
            onError={() => setMapError(true)}
          />
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-ink/5">
          <div className="text-center p-8">
            <MapPin size={48} className="mx-auto text-ink-light/30 mb-4" />
            <p className="text-ink-light/60 text-sm mb-4">地图加载失败</p>
            <a
              href={`https://www.gaode.com/search?query=安吉&center=${center.lng},${center.lat}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-ink text-paper rounded-lg text-sm hover:bg-ink-light transition-colors"
            >
              <ExternalLink size={14} />
              在高德地图中打开
            </a>
          </div>
        </div>
      )}

      {/* 自定义 HTML 标记层（覆盖在高德地图之上） */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        {filteredAttractions.map((a, i) => {
          const isActive = activeAttractionId === a.id || hoveredMarker === a.id;
          return (
            <button
              key={a.id}
              onClick={() => handleMarkerClick(a)}
              onMouseEnter={() => setHoveredMarker(a.id)}
              onMouseLeave={() => setHoveredMarker(null)}
              style={getMarkerStyle(a)}
              className={`absolute pointer-events-auto -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                isActive ? 'scale-125 z-20' : 'scale-100 z-10'
              }`}
              aria-label={`景点 ${a.name}`}
            >
              <div className={`relative flex items-center justify-center w-9 h-9 rounded-full border-2 shadow-lg transition-all duration-300 ${
                isActive
                  ? 'bg-moss border-paper text-paper'
                  : 'bg-paper border-moss text-moss'
              }`}>
                <span className="text-xs font-serif font-medium">{i + 1}</span>
                {isActive && (
                  <span className="absolute inset-0 rounded-full animate-ping bg-moss/40" />
                )}
              </div>
              {isActive && (
                <div className="absolute left-1/2 -translate-x-1/2 mt-1 px-2 py-1 bg-ink text-paper text-[10px] font-serif rounded whitespace-nowrap">
                  {a.name}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {selectedMarker && (
        <div className="absolute bottom-5 left-5 right-5 md:left-auto md:right-5 md:w-72 p-4 bg-paper/95 backdrop-blur-md border border-ink/10 rounded-xl shadow-subtle z-30 animate-fadeIn">
          <button
            onClick={() => setSelectedMarker(null)}
            className="absolute top-2.5 right-2.5 p-1 rounded-full hover:bg-ink/5 text-ink-light/60"
          >
            <X size={16} />
          </button>

          <div className="flex items-start gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg bg-moss/10 flex items-center justify-center shrink-0">
              <MapPin size={16} className="text-moss" />
            </div>
            <div>
              <h4 className="font-serif text-base text-ink">{selectedMarker.name}</h4>
              <p className="text-xs text-ink-light/60 mt-0.5">{selectedMarker.description}</p>
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-2">
            {selectedMarker.day && (
              <div className="flex items-center gap-3 text-xs text-ink-light/60">
                <span className="flex items-center gap-1">
                  <Calendar size={12} />
                  Day {selectedMarker.day}
                </span>
                {selectedMarker.timeSlot && (
                  <span className="flex items-center gap-1">
                    <Clock size={12} />
                    {selectedMarker.timeSlot === 'morning' ? '上午' : 
                     selectedMarker.timeSlot === 'afternoon' ? '下午' : '晚上'}
                  </span>
                )}
              </div>
            )}
            
            <a
              href={`https://www.gaode.com/search?query=${encodeURIComponent(selectedMarker.name + ' 安吉')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-water hover:text-water/80 transition-colors"
            >
              <ExternalLink size={12} />
              <span>高德地图</span>
            </a>
          </div>
        </div>
      )}

      <div className="absolute top-4 left-4 z-20">
        <span className="px-3 py-1.5 bg-paper/90 backdrop-blur-sm rounded-lg border border-ink/5 text-xs font-serif text-ink-light/70">
          共 {filteredAttractions.length} 个景点
        </span>
      </div>

      <div className="absolute bottom-4 right-4 z-20 pointer-events-none">
        <span className="px-2 py-1 bg-paper/80 backdrop-blur-sm rounded text-[10px] font-serif text-ink-light/50">
          点击标记查看详情
        </span>
      </div>
    </div>
  );
}
