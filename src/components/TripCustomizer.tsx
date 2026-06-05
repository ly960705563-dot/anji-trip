import { useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Check, Copy, Download, RotateCcw, CheckCircle2, Pencil, Plus, X } from 'lucide-react';
import { useCustomItinerary, CustomActivity } from '../hooks/useCustomItinerary';

type Slot = 'morning' | 'afternoon' | 'evening';

interface EditState {
  day: number;
  slot: Slot;
  idx: number;
  data: CustomActivity;
}

const emptyActivity: Omit<CustomActivity, 'id'> = {
  time: '00:00',
  title: '新活动',
  description: '',
  type: 'activity',
};

export default function TripCustomizer() {
  const {
    checked, toggleChecked, custom, isCustom, resetCustom,
    moveActivity, deleteActivity, editActivity, addActivity,
    copyToClipboard, exportJSON,
  } = useCustomItinerary();
  const [open, setOpen] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'success' | 'fail'>('idle');
  const [editing, setEditing] = useState<EditState | null>(null);
  const [addingTo, setAddingTo] = useState<{ day: number; slot: Slot } | null>(null);

  const handleCopy = async () => {
    const ok = await copyToClipboard();
    setCopyState(ok ? 'success' : 'fail');
    setTimeout(() => setCopyState('idle'), 2000);
  };

  const slots: Array<{ key: Slot; label: string }> = [
    { key: 'morning', label: '清晨' },
    { key: 'afternoon', label: '午后' },
    { key: 'evening', label: '夜晚' },
  ];

  const checkedCount = Object.values(checked).filter(Boolean).length;
  const totalCount = custom.reduce((sum, d) => sum + d.morning.length + d.afternoon.length + d.evening.length, 0);

  const handleSaveEdit = () => {
    if (!editing) return;
    if (!editing.data.title.trim()) {
      alert('标题不能为空');
      return;
    }
    editActivity(editing.day, editing.slot, editing.idx, {
      time: editing.data.time,
      title: editing.data.title.trim(),
      description: editing.data.description.trim(),
      location: editing.data.location?.trim() || undefined,
      tips: editing.data.tips?.trim() || undefined,
      type: editing.data.type,
    });
    setEditing(null);
  };

  const startAdd = (day: number, slot: Slot) => {
    setAddingTo({ day, slot });
    setEditing({
      day,
      slot,
      idx: -1,
      data: { ...emptyActivity, id: 'new' },
    });
  };

  const startEdit = (day: number, slot: Slot, idx: number, activity: CustomActivity) => {
    setAddingTo(null);
    setEditing({ day, slot, idx, data: { ...activity } });
  };

  const handleSaveAdd = () => {
    if (!editing || !addingTo) return;
    if (!editing.data.title.trim()) {
      alert('标题不能为空');
      return;
    }
    addActivity(addingTo.day, addingTo.slot, {
      time: editing.data.time,
      title: editing.data.title.trim(),
      description: editing.data.description.trim(),
      location: editing.data.location?.trim() || undefined,
      tips: editing.data.tips?.trim() || undefined,
      type: editing.data.type,
    });
    setEditing(null);
    setAddingTo(null);
  };

  return (
    <>
      {/* 浮动按钮 */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-24 z-40 w-14 h-14 rounded-full bg-moss text-paper shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center justify-center"
        aria-label="定制与导出"
      >
        <CheckCircle2 size={20} />
        {isCustom && (
          <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-autumn border-2 border-paper" />
        )}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-ink/30 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-6"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full md:max-w-2xl max-h-[90vh] bg-paper rounded-t-2xl md:rounded-2xl overflow-hidden flex flex-col animate-fadeIn"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-6 border-b border-ink/5 flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl text-ink flex items-center gap-2">
                  <CheckCircle2 size={18} className="text-moss" />
                  定制我的行程
                  {isCustom && <span className="text-[10px] font-normal text-autumn bg-autumn/10 px-1.5 py-0.5 rounded">已定制</span>}
                </h3>
                <p className="text-xs text-ink-light/60 mt-1">
                  已勾选 {checkedCount}/{totalCount} 项 · 可勾选/编辑/调整顺序/删除
                </p>
              </div>
              <div className="flex items-center gap-1">
                {isCustom && (
                  <button
                    onClick={() => { if (confirm('重置为默认行程？所有自定义编辑将丢失。')) resetCustom(); }}
                    className="p-2 rounded-full hover:bg-ink/5 text-ink-light/50"
                    aria-label="重置"
                    title="恢复默认行程"
                  >
                    <RotateCcw size={16} />
                  </button>
                )}
                <button
                  onClick={() => setOpen(false)}
                  className="px-3 py-1.5 text-xs font-serif text-ink-light/70 hover:text-ink"
                >
                  完成
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {custom.map(day => (
                <div key={day.day} className="mb-6 last:mb-0">
                  <div className="flex items-center gap-2 mb-3 px-2">
                    <span className="font-serif text-ink text-sm">Day {day.day}</span>
                    <span className="text-xs text-ink-light/50">· {day.theme}</span>
                  </div>

                  {slots.map(({ key, label }) => {
                    const acts = day[key];
                    return (
                      <div key={key} className="mb-3">
                        <div className="flex items-center justify-between mb-1.5 px-2">
                          <p className="text-[10px] font-serif text-ink-light/40 tracking-wider">{label}</p>
                          <button
                            onClick={() => startAdd(day.day, key)}
                            className="text-[10px] font-serif text-ink-light/40 hover:text-moss flex items-center gap-0.5"
                          >
                            <Plus size={10} />
                            添加
                          </button>
                        </div>
                        <div className="space-y-1.5">
                          {acts.length === 0 ? (
                            <div className="px-3 py-2 text-[11px] text-ink-light/40 italic">
                              这一刻留白
                            </div>
                          ) : (
                            acts.map((a, idx) => {
                              const checkedKey = `${day.day}-${key}-${idx}`;
                              const isChecked = !!checked[checkedKey];
                              return (
                                <div
                                  key={`${day.day}-${key}-${idx}-${a.time}`}
                                  className={`flex items-center gap-2 p-3 rounded-lg border transition-all ${
                                    isChecked ? 'bg-moss/5 border-moss/20' : 'bg-paper border-ink/5'
                                  }`}
                                >
                                  <button
                                    onClick={() => toggleChecked(checkedKey)}
                                    className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all shrink-0 ${
                                      isChecked
                                        ? 'bg-moss border-moss'
                                        : 'border-ink/20 hover:border-moss'
                                    }`}
                                    aria-label={isChecked ? '取消勾选' : '勾选'}
                                  >
                                    {isChecked && <Check size={12} className="text-paper" />}
                                  </button>
                                  <div className="flex-1 min-w-0">
                                    <p className={`text-xs font-serif ${isChecked ? 'text-ink line-through opacity-50' : 'text-ink'}`}>
                                      <span className="text-ink-light/50 mr-1.5">{a.time}</span>
                                      {a.title}
                                    </p>
                                    {a.description && !isChecked && (
                                      <p className="text-[10px] text-ink-light/60 mt-0.5 line-clamp-1">{a.description}</p>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-0.5">
                                    <button
                                      onClick={() => startEdit(day.day, key, idx, a)}
                                      className="p-1 rounded text-ink-light/40 hover:text-moss hover:bg-moss/5"
                                      aria-label="编辑"
                                      title="编辑"
                                    >
                                      <Pencil size={12} />
                                    </button>
                                    <button
                                      onClick={() => moveActivity(day.day, key, idx, 'up')}
                                      disabled={idx === 0}
                                      className="p-1 rounded text-ink-light/40 hover:text-ink hover:bg-ink/5 disabled:opacity-30"
                                      aria-label="上移"
                                    >
                                      <ArrowUp size={12} />
                                    </button>
                                    <button
                                      onClick={() => moveActivity(day.day, key, idx, 'down')}
                                      disabled={idx === acts.length - 1}
                                      className="p-1 rounded text-ink-light/40 hover:text-ink hover:bg-ink/5 disabled:opacity-30"
                                      aria-label="下移"
                                    >
                                      <ArrowDown size={12} />
                                    </button>
                                    <button
                                      onClick={() => { if (confirm(`删除「${a.title}」？`)) deleteActivity(day.day, key, idx); }}
                                      className="p-1 rounded text-ink-light/40 hover:text-plum hover:bg-plum/5"
                                      aria-label="删除"
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-ink/5 bg-paper/50 grid grid-cols-2 gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center justify-center gap-2 py-3 bg-ink text-paper rounded-lg font-serif text-sm hover:bg-ink-light transition-colors"
              >
                {copyState === 'success' ? (
                  <><Check size={14} className="text-moss" />已复制</>
                ) : copyState === 'fail' ? (
                  '复制失败'
                ) : (
                  <><Copy size={14} />复制为文本</>
                )}
              </button>
              <button
                onClick={exportJSON}
                className="flex items-center justify-center gap-2 py-3 bg-paper border border-ink/20 text-ink rounded-lg font-serif text-sm hover:bg-ink/5 transition-colors"
              >
                <Download size={14} />
                下载 JSON
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 编辑 / 新增活动弹窗 */}
      {editing && (
        <div
          className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-6"
          onClick={() => { setEditing(null); setAddingTo(null); }}
        >
          <div
            className="w-full md:max-w-md bg-paper rounded-t-2xl md:rounded-2xl overflow-hidden flex flex-col animate-fadeIn"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-5 border-b border-ink/5 flex items-center justify-between">
              <h3 className="font-serif text-lg text-ink flex items-center gap-2">
                {addingTo ? <Plus size={16} className="text-moss" /> : <Pencil size={16} className="text-moss" />}
                {addingTo ? '新增活动' : '编辑活动'}
              </h3>
              <button
                onClick={() => { setEditing(null); setAddingTo(null); }}
                className="p-2 rounded-full hover:bg-ink/5 text-ink-light/60"
                aria-label="关闭"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <div className="grid grid-cols-[80px_1fr] gap-2">
                <div>
                  <label className="block text-[10px] font-serif text-ink-light/50 mb-1">时间</label>
                  <input
                    type="time"
                    value={editing.data.time}
                    onChange={(e) => setEditing({ ...editing, data: { ...editing.data, time: e.target.value } })}
                    className="w-full px-2 py-2 bg-paper border border-ink/15 rounded-lg text-xs font-serif focus:outline-none focus:border-moss"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-serif text-ink-light/50 mb-1">标题 *</label>
                  <input
                    type="text"
                    value={editing.data.title}
                    onChange={(e) => setEditing({ ...editing, data: { ...editing.data, title: e.target.value } })}
                    placeholder="活动标题"
                    className="w-full px-3 py-2 bg-paper border border-ink/15 rounded-lg text-xs font-serif focus:outline-none focus:border-moss"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-serif text-ink-light/50 mb-1">类型</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['transport', 'food', 'activity', 'view'] as const).map(t => (
                    <button
                      key={t}
                      onClick={() => setEditing({ ...editing, data: { ...editing.data, type: t } })}
                      className={`py-1.5 rounded text-[10px] font-serif transition-all ${
                        editing.data.type === t
                          ? 'bg-moss text-paper'
                          : 'bg-ink/5 text-ink-light/70 hover:bg-ink/10'
                      }`}
                    >
                      {t === 'transport' ? '交通' : t === 'food' ? '餐饮' : t === 'activity' ? '活动' : '观景'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-serif text-ink-light/50 mb-1">地点（可选）</label>
                <input
                  type="text"
                  value={editing.data.location || ''}
                  onChange={(e) => setEditing({ ...editing, data: { ...editing.data, location: e.target.value } })}
                  placeholder="如：将军关漂流起点"
                  className="w-full px-3 py-2 bg-paper border border-ink/15 rounded-lg text-xs font-serif focus:outline-none focus:border-moss"
                />
              </div>

              <div>
                <label className="block text-[10px] font-serif text-ink-light/50 mb-1">描述（可选）</label>
                <textarea
                  value={editing.data.description || ''}
                  onChange={(e) => setEditing({ ...editing, data: { ...editing.data, description: e.target.value } })}
                  rows={2}
                  placeholder="做什么、玩什么、推荐理由..."
                  className="w-full px-3 py-2 bg-paper border border-ink/15 rounded-lg text-xs font-serif focus:outline-none focus:border-moss resize-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-serif text-ink-light/50 mb-1">小贴士（可选）</label>
                <input
                  type="text"
                  value={editing.data.tips || ''}
                  onChange={(e) => setEditing({ ...editing, data: { ...editing.data, tips: e.target.value } })}
                  placeholder="如：提前 30 分钟到场"
                  className="w-full px-3 py-2 bg-paper border border-ink/15 rounded-lg text-xs font-serif focus:outline-none focus:border-moss"
                />
              </div>
            </div>

            <div className="p-4 border-t border-ink/5 bg-paper/50 flex items-center gap-2">
              <button
                onClick={() => { setEditing(null); setAddingTo(null); }}
                className="flex-1 py-2.5 bg-paper border border-ink/15 text-ink-light/70 rounded-lg font-serif text-sm hover:bg-ink/5"
              >
                取消
              </button>
              <button
                onClick={addingTo ? handleSaveAdd : handleSaveEdit}
                className="flex-1 py-2.5 bg-moss text-paper rounded-lg font-serif text-sm hover:bg-moss/90"
              >
                {addingTo ? '添加' : '保存'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
