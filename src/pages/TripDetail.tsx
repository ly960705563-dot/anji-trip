import { useState, useRef, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Share2, Check, Sparkles, Map as MapIcon, List as ListIcon } from 'lucide-react';
import { itineraryData, attractions } from '../data/itinerary';
import DayTabs from '../components/DayTabs';
import TimeSlotTabs from '../components/TimeSlotTabs';
import ActivityCard from '../components/ActivityCard';
import AnjiMap from '../components/AnjiMap';
import { useStamps } from '../hooks/useStamps';
import { itineraryStorage } from '../utils/storage';

export default function TripDetail() {
  const params = useParams<{ day: string }>();
  const navigate = useNavigate();
  const day = params.day ? parseInt(params.day) : 1;
  const dayData = itineraryData.find(d => d.day === day) || itineraryData[0];
  const { collect, collected } = useStamps();
  const [timeSlot, setTimeSlot] = useState<'morning' | 'afternoon' | 'evening'>('morning');
  const [activeAttractionId, setActiveAttractionId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [shared, setShared] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const currentSlotActivities = timeSlot === 'morning' ? dayData.morning : 
                                  timeSlot === 'afternoon' ? dayData.afternoon : 
                                  dayData.evening;

  // IntersectionObserver 跟踪当前活动
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    const observeCard = (el: HTMLDivElement, attractionId: string | undefined) => {
      if (!attractionId) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting && entry.intersectionRatio > 0.3) {
              setActiveAttractionId(attractionId);
            }
          });
        },
        { threshold: [0.3, 0.6] }
      );
      observer.observe(el);
      observers.push(observer);
    };
    cardRefs.current.forEach((el, id) => {
      observeCard(el, id);
    });
    return () => observers.forEach(o => o.disconnect());
  }, [timeSlot, day]);

  // 进入页面时收集当前 Day 的印章
  useEffect(() => {
    const dayAttractions = ['jiangjun', 'baofu', 'minsu', 'g318', 'farm', 'xiaohang', 'shenlan'];
    const timer = setTimeout(() => {
      dayAttractions.forEach(id => collect(id));
    }, 1500);
    return () => clearTimeout(timer);
  }, [day, collect]);

  // 同步滚动时间轴到指定 attraction
  const scrollToAttraction = useCallback((attractionId: string) => {
    const el = cardRefs.current.get(attractionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setActiveAttractionId(attractionId);
    }
  }, []);

  // 初始化：从存储中恢复 trip
  useEffect(() => {
    itineraryStorage.touch();
  }, []);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: '安吉两日游攻略', url });
      } catch {}
    } else {
      navigator.clipboard.writeText(url);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    }
  };

  return (
    <div ref={containerRef} className="min-h-screen bg-paper">
      <div className="sticky top-0 z-30 bg-paper/95 backdrop-blur-md border-b border-ink/5">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-ink-light/70 hover:text-ink transition-colors"
          >
            <ArrowLeft size={18} />
            <span className="text-sm font-serif">返回</span>
          </button>
          
          <div className="flex items-center gap-3">
            <Calendar size={16} className="text-moss" />
            <span className="font-serif text-ink">Day {dayData.day} · {dayData.theme}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-serif text-ink-light/70 hover:text-ink transition-colors"
            >
              {shared ? <Check size={14} className="text-moss" /> : <Share2 size={14} />}
              <span className="hidden md:inline">{shared ? '已复制' : '分享'}</span>
            </button>
            <div className="flex md:hidden items-center bg-ink/5 rounded-full p-0.5">
              <button
                onClick={() => setMobileView('list')}
                className={`px-2.5 py-1 rounded-full text-xs font-serif transition-all ${
                  mobileView === 'list' ? 'bg-paper text-ink shadow-sm' : 'text-ink-light/60'
                }`}
              >
                <ListIcon size={12} className="inline mr-1" />
                行程
              </button>
              <button
                onClick={() => setMobileView('map')}
                className={`px-2.5 py-1 rounded-full text-xs font-serif transition-all ${
                  mobileView === 'map' ? 'bg-paper text-ink shadow-sm' : 'text-ink-light/60'
                }`}
              >
                <MapIcon size={12} className="inline mr-1" />
                地图
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="mb-6 animate-fadeIn">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={14} className="text-autumn" />
            <span className="text-xs font-serif text-ink-light/50">第 {dayData.day} 天</span>
          </div>
          <h1 className="font-serif text-3xl md:text-4xl text-ink mb-2">{dayData.theme}</h1>
          <p className="text-ink-light/60 text-sm md:text-base">{dayData.subtitle}</p>
          
          <div className="mt-3 flex items-center gap-2 text-xs text-ink-light/50">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-moss" />
              已收集 {collected.length}/12 枚印章
            </span>
            <span className="text-ink-light/30">·</span>
            <span>当前选中：{attractions.find(a => a.id === activeAttractionId)?.name || '滚动以查看'}</span>
          </div>
        </div>

        <DayTabs selectedDay={day} onDayChange={(d) => navigate(`/trip/${d}`)} />
        <TimeSlotTabs selectedSlot={timeSlot} onSlotChange={setTimeSlot} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <div className={`${mobileView === 'map' ? 'hidden lg:block' : 'block'}`}>
            <div className="space-y-2">
              {currentSlotActivities.length === 0 ? (
                <div className="text-center py-16 text-ink-light/40 text-sm font-serif">
                  此刻山林已入睡
                </div>
              ) : (
                currentSlotActivities.map((activity, idx) => (
                  <ActivityCard
                    key={`${activity.time}-${idx}`}
                    ref={(el) => {
                      if (el && activity.attractionId) {
                        cardRefs.current.set(activity.attractionId, el);
                      }
                    }}
                    activity={activity}
                    index={idx}
                    isActive={activeAttractionId === activity.attractionId}
                    onClick={() => activity.attractionId && scrollToAttraction(activity.attractionId)}
                  />
                ))
              )}
            </div>
          </div>

          <div className={`${mobileView === 'list' ? 'hidden lg:block' : 'block'} lg:sticky lg:top-24 lg:self-start`}>
            <div className="h-[calc(100vh-8rem)] min-h-[500px]">
              <AnjiMap
                selectedDay={day}
                activeAttractionId={activeAttractionId}
                onAttractionClick={(id) => scrollToAttraction(id)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
