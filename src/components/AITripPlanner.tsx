import { useState } from 'react';
import { Sparkles, X, ArrowRight, RotateCcw } from 'lucide-react';
import { itineraryData } from '../data/itinerary';
import { storage } from '../utils/storage';

interface PlanConfig {
  days: 1 | 2 | 3;
  companions: 'solo' | 'couple' | 'family' | 'friends';
  pace: 'relaxed' | 'standard' | 'packed';
  mustInclude: string[];
}

const COMPANIONS = [
  { value: 'solo', label: '独行', desc: '随性慢游，留白多' },
  { value: 'couple', label: '情侣', desc: '氛围感强，有拍照点' },
  { value: 'family', label: '家庭', desc: '轻松安全，适合长辈小孩' },
  { value: 'friends', label: '朋友', desc: '玩得尽兴，节奏紧凑' },
];

const PACES = [
  { value: 'relaxed', label: '慢游', desc: '每天 2-3 个活动' },
  { value: 'standard', label: '标准', desc: '每天 4-5 个活动' },
  { value: 'packed', label: '紧凑', desc: '每天 6+ 个活动' },
];

const MUST_INCLUDE_OPTIONS = [
  { id: 'rafting', label: '漂流' },
  { id: 'sunset', label: '日落' },
  { id: 'food', label: '美食' },
  { id: 'culture', label: '人文' },
  { id: 'photo', label: '拍照打卡' },
  { id: 'hiking', label: '徒步' },
];

interface GeneratedPlan {
  title: string;
  subtitle: string;
  highlights: string[];
  days: { theme: string; activities: Array<{ time: string; title: string }> }[];
}

function generatePlan(config: PlanConfig): GeneratedPlan {
  const { days, companions, pace, mustInclude } = config;
  const allActivities = itineraryData.flatMap(d => [
    ...d.morning.map(a => ({ ...a, day: d.day, slot: 'morning' as const })),
    ...d.afternoon.map(a => ({ ...a, day: d.day, slot: 'afternoon' as const })),
    ...d.evening.map(a => ({ ...a, day: d.day, slot: 'evening' as const })),
  ]);

  // 简单评分：基于偏好匹配
  const scored = allActivities.map(a => {
    let score = 0;
    if (mustInclude.includes('rafting') && a.attractionId === 'jiangjun') score += 10;
    if (mustInclude.includes('sunset') && a.attractionId === 'g318') score += 10;
    if (mustInclude.includes('food') && a.type === 'food') score += 5;
    if (mustInclude.includes('hiking') && a.attractionId === 'xiaohang') score += 10;
    if (mustInclude.includes('photo') && a.attractionId === 'shenlan') score += 10;
    if (mustInclude.includes('culture') && a.type === 'view') score += 3;
    if (companions === 'family' && a.type === 'view') score += 2;
    if (companions === 'couple' && a.attractionId === 'g318') score += 3;
    if (companions === 'friends' && a.attractionId === 'jiangjun') score += 3;
    if (pace === 'relaxed' && a.type === 'transport') score -= 1;
    return { a, score };
  }).sort((x, y) => y.score - x.score);

  const dayCount = Math.min(days, itineraryData.length);
  const actsPerDay = pace === 'relaxed' ? 3 : pace === 'standard' ? 5 : 7;
  const totalActs = dayCount * actsPerDay;

  const picks = scored.slice(0, totalActs).map(s => s.a);
  const dayBuckets: { theme: string; activities: typeof picks }[] = [];
  for (let i = 0; i < dayCount; i++) {
    const dayActs = picks.filter((_, idx) => idx % dayCount === i);
    const dayData = itineraryData[i];
    dayBuckets.push({
      theme: dayData?.theme || `Day ${i + 1}`,
      activities: dayActs,
    });
  }

  const highlights: string[] = [];
  if (mustInclude.includes('rafting')) highlights.push('🎋 安排了将军关激流漂流');
  if (mustInclude.includes('sunset')) highlights.push('🌅 318 观景台日落机位');
  if (mustInclude.includes('photo')) highlights.push('📸 深蓝计划蓝色集装箱出片');
  if (mustInclude.includes('hiking')) highlights.push('🥾 小杭坑轻徒步环线');
  if (mustInclude.includes('food')) highlights.push('🍲 必尝百笋宴 + 土鸡煲');
  if (mustInclude.includes('culture')) highlights.push('📜 余村两山理论发源地（可选）');

  const title = companions === 'family' ? '亲子·慢游安吉'
    : companions === 'couple' ? '情侣·出片安吉'
    : companions === 'friends' ? '闺蜜局·尽兴安吉'
    : '独行·随心安吉';

  return {
    title: `${title} · ${dayCount}日${pace === 'packed' ? '紧凑' : pace === 'relaxed' ? '慢游' : '标准'}版`,
    subtitle: `基于你的偏好：${mustInclude.length ? mustInclude.map(m => MUST_INCLUDE_OPTIONS.find(o => o.id === m)?.label).join('、') : '无'}`,
    highlights,
    days: dayBuckets,
  };
}

export default function AITripPlanner() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [config, setConfig] = useState<PlanConfig>({
    days: 2,
    companions: 'friends',
    pace: 'standard',
    mustInclude: [],
  });
  const [plan, setPlan] = useState<GeneratedPlan | null>(null);

  const toggleMust = (id: string) => {
    setConfig(prev => ({
      ...prev,
      mustInclude: prev.mustInclude.includes(id)
        ? prev.mustInclude.filter(x => x !== id)
        : [...prev.mustInclude, id],
    }));
  };

  const handleGenerate = () => {
    const p = generatePlan(config);
    setPlan(p);
    storage.set('last_plan', p);
    setStep(4);
  };

  const handleReset = () => {
    setStep(0);
    setPlan(null);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 left-6 z-40 px-4 py-3 rounded-full bg-gradient-to-r from-moss to-water text-paper shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center gap-2"
        aria-label="AI 定制行程"
      >
        <Sparkles size={16} />
        <span className="text-sm font-serif">AI 定制</span>
      </button>

      {open && (
        <div 
          className="fixed inset-0 z-50 bg-ink/30 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-6"
          onClick={() => setOpen(false)}
        >
          <div 
            className="w-full md:max-w-lg max-h-[90vh] bg-paper rounded-t-2xl md:rounded-2xl overflow-hidden flex flex-col animate-fadeIn"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-6 border-b border-ink/5 flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl text-ink flex items-center gap-2">
                  <Sparkles size={18} className="text-moss" />
                  AI 行程定制
                </h3>
                <p className="text-xs text-ink-light/60 mt-1">4 步生成专属方案</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-2 rounded-full hover:bg-ink/5 text-ink-light/60"
                aria-label="关闭"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {/* Stepper */}
              <div className="flex items-center gap-1 mb-6">
                {[0, 1, 2, 3, 4].map(i => (
                  <div 
                    key={i} 
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      i <= step ? 'bg-moss' : 'bg-ink/5'
                    }`}
                  />
                ))}
              </div>

              {step === 0 && (
                <div>
                  <h4 className="font-serif text-lg text-ink mb-4">① 出行几天？</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map(d => (
                      <button
                        key={d}
                        onClick={() => { setConfig(prev => ({ ...prev, days: d as 1 | 2 | 3 })); setStep(1); }}
                        className={`p-4 rounded-xl border-2 transition-all ${
                          config.days === d ? 'bg-moss/10 border-moss' : 'border-ink/10 hover:border-moss/50'
                        }`}
                      >
                        <p className="text-2xl font-serif text-ink">{d}</p>
                        <p className="text-xs text-ink-light/60 mt-1">天</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <h4 className="font-serif text-lg text-ink mb-4">② 谁和你一起？</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {COMPANIONS.map(c => (
                      <button
                        key={c.value}
                        onClick={() => { setConfig(prev => ({ ...prev, companions: c.value as any })); setStep(2); }}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${
                          config.companions === c.value ? 'bg-moss/10 border-moss' : 'border-ink/10 hover:border-moss/50'
                        }`}
                      >
                        <p className="font-serif text-ink">{c.label}</p>
                        <p className="text-xs text-ink-light/60 mt-1">{c.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h4 className="font-serif text-lg text-ink mb-4">③ 节奏偏好？</h4>
                  <div className="space-y-2">
                    {PACES.map(p => (
                      <button
                        key={p.value}
                        onClick={() => { setConfig(prev => ({ ...prev, pace: p.value as any })); setStep(3); }}
                        className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                          config.pace === p.value ? 'bg-moss/10 border-moss' : 'border-ink/10 hover:border-moss/50'
                        }`}
                      >
                        <p className="font-serif text-ink">{p.label}</p>
                        <p className="text-xs text-ink-light/60 mt-1">{p.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h4 className="font-serif text-lg text-ink mb-4">④ 必玩项目（多选）</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {MUST_INCLUDE_OPTIONS.map(o => {
                      const selected = config.mustInclude.includes(o.id);
                      return (
                        <button
                          key={o.id}
                          onClick={() => toggleMust(o.id)}
                          className={`p-3 rounded-xl border-2 transition-all ${
                            selected ? 'bg-moss/10 border-moss text-ink' : 'border-ink/10 text-ink-light/70 hover:border-moss/50'
                          }`}
                        >
                          <span className="text-sm font-serif">{o.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={handleGenerate}
                    className="w-full mt-6 py-3 bg-gradient-to-r from-moss to-water text-paper rounded-xl font-serif flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                  >
                    生成专属方案
                    <ArrowRight size={16} />
                  </button>
                </div>
              )}

              {step === 4 && plan && (
                <div className="animate-fadeIn">
                  <h3 className="font-serif text-xl text-ink mb-2">{plan.title}</h3>
                  <p className="text-xs text-ink-light/60 mb-4">{plan.subtitle}</p>

                  {plan.highlights.length > 0 && (
                    <div className="mb-4 p-3 rounded-xl bg-gradient-to-br from-moss/5 to-water/5 border border-moss/15">
                      <p className="text-xs font-serif text-ink-light/60 mb-2">✨ 亮点</p>
                      <ul className="space-y-1">
                        {plan.highlights.map((h, i) => (
                          <li key={i} className="text-sm text-ink">{h}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="space-y-3">
                    {plan.days.map((d, i) => (
                      <div key={i} className="p-3 rounded-xl border border-ink/5">
                        <p className="text-xs font-serif text-ink-light/60 mb-2">Day {i + 1} · {d.theme}</p>
                        <div className="space-y-1.5">
                          {d.activities.map((a, j) => (
                            <div key={j} className="flex items-baseline gap-2 text-xs">
                              <span className="text-ink-light/50 shrink-0 w-12">{a.time}</span>
                              <span className="text-ink">{a.title}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleReset}
                    className="w-full mt-4 py-2.5 border border-ink/15 text-ink-light/70 rounded-lg font-serif text-sm hover:bg-ink/5 flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw size={12} />
                    重新定制
                  </button>
                </div>
              )}
            </div>

            {step > 0 && step < 4 && (
              <div className="p-4 border-t border-ink/5 flex items-center justify-between">
                <button
                  onClick={() => setStep(s => Math.max(0, s - 1))}
                  className="text-xs font-serif text-ink-light/60 hover:text-ink"
                >
                  ← 上一步
                </button>
                <span className="text-[10px] font-serif text-ink-light/40">第 {step + 1} / 4 步</span>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
