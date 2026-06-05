import { useState, useEffect } from 'react';
import { CloudRain, Sun, Thermometer, X, ArrowRight, Sparkles } from 'lucide-react';

interface Alternative {
  condition: 'rain' | 'cold' | 'hot';
  activityId: string;
  title: string;
  reason: string;
  altActivity: {
    title: string;
    description: string;
    location: string;
  };
}

const ALTERNATIVES: Alternative[] = [
  {
    condition: 'rain',
    activityId: 'jiangjun',
    title: '将军关漂流',
    reason: '山区雷雨，漂流存在安全风险',
    altActivity: {
      title: '竹博园室内参观',
      description: '在竹博园室内博物馆避雨，看大熊猫、看竹编艺术品。雨后竹海云雾缭绕，更出片。',
      location: '中国竹子博览园',
    },
  },
  {
    condition: 'rain',
    activityId: 'xiaohang',
    title: '小杭坑徒步',
    reason: '石子路湿滑，溯溪有涨水风险',
    altActivity: {
      title: '溪龙白茶谷·茶室品茗',
      description: '在万亩茶园的茶室里品白茶、看雨打茶尖。一壶明前白茶配笋干，是雨天的最佳打开方式。',
      location: '溪龙白茶谷',
    },
  },
  {
    condition: 'hot',
    activityId: 'g318',
    title: '318 观景台日落',
    reason: '高温天气，山顶暴晒易中暑',
    altActivity: {
      title: '深蓝计划 + 室内咖啡',
      description: '把日落行程调到傍晚，午后先去深蓝计划 XCAFE 吹空调喝咖啡，等气温下降再上山。',
      location: '深蓝计划 + 318 观景台',
    },
  },
  {
    condition: 'cold',
    activityId: 'jiangjun',
    title: '将军关漂流',
    reason: '气温过低，山泉水冰冷',
    altActivity: {
      title: '民宿围炉煮茶',
      description: '在竹海民宿的木屋里围炉煮一壶安吉白茶，烤红薯、年糕，看窗外竹海风过，更有意境。',
      location: '竹海民宿',
    },
  },
];

interface WeatherInfo {
  temp: number;
  condition: 'sunny' | 'cloudy' | 'rain' | 'snow';
  description: string;
}

export default function SmartAlternatives() {
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // 模拟天气（实际可接入和风/OpenWeather API）
    const saved = storage.get<WeatherInfo | null>('mock_weather', null);
    if (saved) {
      setWeather(saved);
    } else {
      // 简单温度模拟
      const temp = 22 + Math.floor(Math.random() * 12);
      const condition: WeatherInfo['condition'] = Math.random() > 0.7 ? 'rain' : 'cloudy';
      const info: WeatherInfo = {
        temp,
        condition,
        description: condition === 'rain' ? '阵雨' : temp > 30 ? '晴热' : temp < 10 ? '阴冷' : '多云',
      };
      setWeather(info);
      storage.set('mock_weather', info);
    }
  }, []);

  if (!weather || dismissed) return null;

  const matchedAlts: Alternative[] = [];
  if (weather.condition === 'rain') matchedAlts.push(...ALTERNATIVES.filter(a => a.condition === 'rain'));
  if (weather.temp > 30) matchedAlts.push(...ALTERNATIVES.filter(a => a.condition === 'hot'));
  if (weather.temp < 12) matchedAlts.push(...ALTERNATIVES.filter(a => a.condition === 'cold'));

  return (
    <>
      {matchedAlts.length > 0 && (
        <button
          onClick={() => setOpen(true)}
          className="fixed top-20 left-6 z-40 px-3 py-2 rounded-full bg-plum/10 border border-plum/20 shadow-subtle text-xs font-serif text-plum hover:bg-plum/15 transition-all flex items-center gap-1.5"
        >
          <CloudRain size={12} />
          智能建议 · {matchedAlts.length} 条
        </button>
      )}

      {open && (
        <div 
          className="fixed inset-0 z-50 bg-ink/30 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-6"
          onClick={() => setOpen(false)}
        >
          <div 
            className="w-full md:max-w-lg max-h-[85vh] bg-paper rounded-t-2xl md:rounded-2xl overflow-hidden flex flex-col animate-fadeIn"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-6 border-b border-ink/5 flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl text-ink flex items-center gap-2">
                  <Sparkles size={18} className="text-plum" />
                  智能替代建议
                </h3>
                <p className="text-xs text-ink-light/60 mt-1 flex items-center gap-1.5">
                  {weather.condition === 'rain' ? <CloudRain size={11} /> : <Thermometer size={11} />}
                  当前 {weather.temp}°C · {weather.description}
                </p>
              </div>
              <button
                onClick={() => { setOpen(false); setDismissed(true); }}
                className="p-2 rounded-full hover:bg-ink/5 text-ink-light/60"
                aria-label="关闭"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {matchedAlts.map((alt, i) => (
                <div key={i} className="p-4 rounded-xl border border-plum/15 bg-plum/5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs text-plum/70 font-serif line-through">{alt.title}</span>
                    <ArrowRight size={12} className="text-ink-light/30" />
                  </div>
                  <p className="text-xs text-ink-light/60 mb-3">
                    ⚠️ {alt.reason}
                  </p>
                  <div className="p-3 rounded-lg bg-paper border border-moss/15">
                    <p className="font-serif text-sm text-ink mb-1">✨ 建议：{alt.altActivity.title}</p>
                    <p className="text-xs text-ink-light/70 leading-relaxed mb-1.5">
                      {alt.altActivity.description}
                    </p>
                    <p className="text-[10px] text-ink-light/50 font-serif">📍 {alt.altActivity.location}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// 复用 storage
import { storage } from '../utils/storage';
