import { useState, useEffect, useRef } from 'react';
import { Calendar, Check, X, Backpack, Plus, Pencil, Trash2, ArrowUp, ArrowDown, RotateCcw, Download, Upload, FolderPlus } from 'lucide-react';
import { itineraryStorage, storage } from '../utils/storage';

type ChecklistItem = { id: string; label: string; category: string };

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  { id: 'swimwear', label: '换洗衣物', category: '漂流' },
  { id: 'waterproof', label: '手机防水袋', category: '漂流' },
  { id: 'shoes', label: '防滑溯溪鞋', category: '漂流' },
  { id: 'towel', label: '毛巾', category: '漂流' },
  { id: 'jacket', label: '薄外套（山顶/夜间）', category: '通用' },
  { id: 'snacks', label: '能量零食', category: '通用' },
  { id: 'water', label: '矿泉水 1.5L×N', category: '通用' },
  { id: 'mosquito', label: '驱蚊水', category: '徒步' },
  { id: 'mat', label: '野餐垫', category: '徒步' },
  { id: 'camera', label: '相机 + 充电宝', category: '拍照' },
];

const CUSTOM_KEY = 'custom_checklist';

const newId = () => `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

export default function CountdownChecklist() {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<string | null>(itineraryStorage.getDepartureDate());
  const [checkState, setCheckState] = useState<Record<string, boolean>>(itineraryStorage.getChecklist());
  const [items, setItems] = useState<ChecklistItem[]>(() => storage.get<ChecklistItem[] | null>(CUSTOM_KEY, null) || DEFAULT_CHECKLIST);
  const [editing, setEditing] = useState(false);
  const [daysLeft, setDaysLeft] = useState<number | null>(null);
  const [editingItem, setEditingItem] = useState<{ id: string; label: string; category: string } | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showAddCategory, setShowAddCategory] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (date) {
      const target = new Date(date).getTime();
      const now = Date.now();
      const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
      setDaysLeft(diff);
    }
  }, [date]);

  // 持久化自定义清单
  useEffect(() => {
    const isDefault = JSON.stringify(items) === JSON.stringify(DEFAULT_CHECKLIST);
    if (isDefault) {
      storage.remove(CUSTOM_KEY);
    } else {
      storage.set(CUSTOM_KEY, items);
    }
  }, [items]);

  const setDeparture = (newDate: string) => {
    setDate(newDate);
    itineraryStorage.setDepartureDate(newDate);
  };

  const toggleCheck = (id: string) => {
    if (editing) return;
    const updated = { ...checkState, [id]: !checkState[id] };
    setCheckState(updated);
    itineraryStorage.setChecklist(updated);
  };

  // 编辑：新增条目（默认追加到当前分类或「自定义」）
  const handleAddItem = (category: string) => {
    const newItem: ChecklistItem = { id: newId(), label: '新项目', category };
    setItems(prev => [...prev, newItem]);
    setEditingItem(newItem);
  };

  // 编辑：保存条目
  const handleSaveItem = (id: string, label: string, category: string) => {
    if (!label.trim()) return;
    setItems(prev => prev.map(it => it.id === id ? { ...it, label: label.trim(), category: category.trim() || '自定义' } : it));
    setEditingItem(null);
  };

  // 编辑：删除条目
  const handleDelete = (id: string) => {
    if (!confirm('删除这条目？')) return;
    setItems(prev => prev.filter(it => it.id !== id));
    setCheckState(prev => {
      const { [id]: _, ...rest } = prev;
      return rest;
    });
  };

  // 编辑：移动条目
  const move = (id: string, dir: 'up' | 'down') => {
    setItems(prev => {
      const idx = prev.findIndex(it => it.id === id);
      if (idx < 0) return prev;
      const target = dir === 'up' ? idx - 1 : idx + 1;
      if (target < 0 || target >= prev.length) return prev;
      // 只在同分类内移动
      if (prev[target].category !== prev[idx].category) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  // 新增分类
  const handleAddCategory = () => {
    const name = newCategoryName.trim();
    if (!name) return;
    if (items.some(it => it.category === name)) {
      alert('该分类已存在');
      return;
    }
    setNewCategoryName('');
    setShowAddCategory(false);
    handleAddItem(name);
  };

  // 重置为默认
  const handleReset = () => {
    if (!confirm('恢复为默认清单？自定义内容将丢失。')) return;
    setItems(DEFAULT_CHECKLIST);
    setCheckState({});
    itineraryStorage.setChecklist({});
  };

  // 导出
  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ items, checkState }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `我的出发清单-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 导入
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (Array.isArray(data.items)) {
          // 过滤无效项
          const valid = data.items.filter((it: any) => it && it.id && it.label && it.category);
          if (valid.length === 0) {
            alert('未发现有效条目');
            return;
          }
          setItems(valid);
          if (data.checkState && typeof data.checkState === 'object') {
            setCheckState(data.checkState);
            itineraryStorage.setChecklist(data.checkState);
          }
          alert(`已导入 ${valid.length} 个条目`);
        } else {
          alert('文件格式不正确');
        }
      } catch {
        alert('文件解析失败');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const categories = Array.from(new Set(items.map(it => it.category)));
  const checkedCount = items.filter(it => checkState[it.id]).length;
  const totalCount = items.length;
  const isCustom = JSON.stringify(items) !== JSON.stringify(DEFAULT_CHECKLIST);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed top-20 right-6 z-40 px-3 py-2 rounded-full bg-paper/95 backdrop-blur-md border border-ink/10 shadow-subtle text-xs font-serif text-ink-light/70 hover:text-ink hover:border-moss/30 transition-all flex items-center gap-1.5"
        aria-label="出发准备"
      >
        <Backpack size={12} />
        {daysLeft !== null ? (
          <span>还有 <span className="text-moss font-medium">{daysLeft}</span> 天</span>
        ) : (
          <span>出发准备</span>
        )}
        {isCustom && <span className="w-1.5 h-1.5 rounded-full bg-autumn ml-0.5" />}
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
                  <Backpack size={18} className="text-moss" />
                  出发准备
                  {isCustom && <span className="text-[10px] font-normal text-autumn bg-autumn/10 px-1.5 py-0.5 rounded">自定义</span>}
                </h3>
                <p className="text-xs text-ink-light/60 mt-1">
                  {daysLeft !== null
                    ? (daysLeft > 0 ? `距离出发还有 ${daysLeft} 天` : daysLeft === 0 ? '就是今天！' : `已出发 ${Math.abs(daysLeft)} 天`)
                    : '设置出发日 + 勾选装备'}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setEditing(e => !e)}
                  className={`p-2 rounded-full transition-colors ${
                    editing ? 'bg-moss text-paper' : 'hover:bg-ink/5 text-ink-light/60'
                  }`}
                  aria-label={editing ? '完成编辑' : '编辑'}
                  title={editing ? '完成编辑' : '编辑清单'}
                >
                  {editing ? <Check size={16} /> : <Pencil size={16} />}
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
              {/* 出发日 */}
              <div className="mb-6 p-4 rounded-xl bg-gradient-to-br from-moss/5 to-water/5 border border-moss/15">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar size={14} className="text-moss" />
                  <span className="text-sm font-serif text-ink">出发日期</span>
                </div>
                <input
                  type="date"
                  value={date || ''}
                  onChange={(e) => setDeparture(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 bg-paper border border-ink/15 rounded-lg text-sm font-serif focus:outline-none focus:border-moss"
                />
                {daysLeft !== null && daysLeft > 0 && daysLeft <= 7 && (
                  <p className="text-xs text-autumn mt-2">⏰ 即将出发，建议提前预订民宿</p>
                )}
              </div>

              {/* 装备清单 */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-serif text-ink flex items-center gap-2">
                    <Backpack size={14} className="text-moss" />
                    装备清单
                  </h4>
                  <span className="text-xs text-ink-light/50">{checkedCount}/{totalCount}</span>
                </div>

                {categories.map(cat => {
                  const catItems = items.filter(it => it.category === cat);
                  if (catItems.length === 0) return null;
                  return (
                    <div key={cat} className="mb-3">
                      <p className="text-[10px] font-serif text-ink-light/40 mb-1.5 tracking-wider">{cat}</p>
                      <div className="space-y-1.5">
                        {catItems.map((item, idx) => {
                          const isEditing = editingItem?.id === item.id;
                          return (
                            <div
                              key={item.id}
                              className={`flex items-center gap-2.5 p-2.5 rounded-lg border transition-all ${
                                checkState[item.id] && !editing
                                  ? 'bg-moss/5 border-moss/20'
                                  : editing
                                  ? 'bg-paper border-autumn/30'
                                  : 'bg-paper border-ink/5 hover:border-moss/30'
                              }`}
                            >
                              {editing ? (
                                <>
                                  <div className="flex flex-col shrink-0">
                                    <button
                                      onClick={() => move(item.id, 'up')}
                                      disabled={idx === 0}
                                      className="p-0.5 text-ink-light/40 hover:text-ink disabled:opacity-20"
                                      aria-label="上移"
                                    >
                                      <ArrowUp size={10} />
                                    </button>
                                    <button
                                      onClick={() => move(item.id, 'down')}
                                      disabled={idx === catItems.length - 1}
                                      className="p-0.5 text-ink-light/40 hover:text-ink disabled:opacity-20"
                                      aria-label="下移"
                                    >
                                      <ArrowDown size={10} />
                                    </button>
                                  </div>
                                  {isEditing ? (
                                    <div className="flex-1 flex flex-col gap-1.5">
                                      <input
                                        type="text"
                                        value={editingItem.label}
                                        onChange={(e) => setEditingItem({ ...editingItem, label: e.target.value })}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') handleSaveItem(item.id, editingItem.label, editingItem.category);
                                          if (e.key === 'Escape') setEditingItem(null);
                                        }}
                                        autoFocus
                                        className="w-full px-2 py-1 bg-paper border border-moss/40 rounded text-xs font-serif focus:outline-none focus:border-moss"
                                        placeholder="物品名称"
                                      />
                                      <select
                                        value={editingItem.category}
                                        onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                                        className="w-full px-2 py-1 bg-paper border border-ink/15 rounded text-xs font-serif focus:outline-none focus:border-moss"
                                      >
                                        {categories.map(c => (
                                          <option key={c} value={c}>{c}</option>
                                        ))}
                                        <option value="自定义">自定义</option>
                                      </select>
                                      <div className="flex items-center gap-1.5">
                                        <button
                                          onClick={() => handleSaveItem(item.id, editingItem.label, editingItem.category)}
                                          className="px-2 py-1 bg-moss text-paper rounded text-[10px] font-serif hover:bg-moss/90"
                                        >
                                          保存
                                        </button>
                                        <button
                                          onClick={() => setEditingItem(null)}
                                          className="px-2 py-1 text-ink-light/60 hover:text-ink text-[10px] font-serif"
                                        >
                                          取消
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <button
                                      onClick={() => setEditingItem({ ...item })}
                                      className="flex-1 text-left"
                                    >
                                      <span className="text-xs text-ink">{item.label}</span>
                                    </button>
                                  )}
                                  <div className="flex items-center gap-0.5 shrink-0">
                                    <button
                                      onClick={() => setEditingItem({ ...item })}
                                      className="p-1.5 rounded text-ink-light/50 hover:text-moss hover:bg-moss/5"
                                      aria-label="编辑"
                                    >
                                      <Pencil size={12} />
                                    </button>
                                    <button
                                      onClick={() => handleDelete(item.id)}
                                      className="p-1.5 rounded text-ink-light/50 hover:text-plum hover:bg-plum/5"
                                      aria-label="删除"
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  </div>
                                </>
                              ) : (
                                <>
                                  <button
                                    onClick={() => toggleCheck(item.id)}
                                    className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all shrink-0 ${
                                      checkState[item.id]
                                        ? 'bg-moss border-moss'
                                        : 'border-ink/20'
                                    }`}
                                  >
                                    {checkState[item.id] && <Check size={10} className="text-paper" />}
                                  </button>
                                  <button
                                    onClick={() => toggleCheck(item.id)}
                                    className="flex-1 text-left"
                                  >
                                    <span className={`text-xs ${checkState[item.id] ? 'line-through text-ink-light/40' : 'text-ink'}`}>
                                      {item.label}
                                    </span>
                                  </button>
                                </>
                              )}
                            </div>
                          );
                        })}
                        {editing && (
                          <button
                            onClick={() => handleAddItem(cat)}
                            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg border border-dashed border-ink/15 text-ink-light/50 hover:border-moss/40 hover:text-moss text-xs font-serif transition-colors"
                          >
                            <Plus size={12} />
                            添加「{cat}」项
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {editing && (
                  <div className="mt-2 space-y-2">
                    {showAddCategory ? (
                      <div className="flex items-center gap-1.5 p-2 rounded-lg border border-moss/30 bg-moss/5">
                        <input
                          type="text"
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleAddCategory();
                            if (e.key === 'Escape') { setShowAddCategory(false); setNewCategoryName(''); }
                          }}
                          autoFocus
                          placeholder="新分类名称"
                          className="flex-1 px-2 py-1 bg-paper border border-ink/15 rounded text-xs font-serif focus:outline-none focus:border-moss"
                        />
                        <button
                          onClick={handleAddCategory}
                          className="px-2 py-1 bg-moss text-paper rounded text-[10px] font-serif"
                        >
                          创建
                        </button>
                        <button
                          onClick={() => { setShowAddCategory(false); setNewCategoryName(''); }}
                          className="px-2 py-1 text-ink-light/60 hover:text-ink text-[10px] font-serif"
                        >
                          取消
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowAddCategory(true)}
                        className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg border border-dashed border-ink/15 text-ink-light/50 hover:border-moss/40 hover:text-moss text-xs font-serif transition-colors"
                      >
                        <FolderPlus size={12} />
                        新建分类
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {editing && (
              <div className="p-4 border-t border-ink/5 bg-paper/50 grid grid-cols-3 gap-2">
                <button
                  onClick={handleReset}
                  className="flex items-center justify-center gap-1.5 py-2.5 bg-paper border border-ink/15 text-ink-light/70 rounded-lg font-serif text-xs hover:bg-ink/5 transition-colors"
                >
                  <RotateCcw size={12} />
                  恢复默认
                </button>
                <button
                  onClick={handleExport}
                  className="flex items-center justify-center gap-1.5 py-2.5 bg-paper border border-ink/15 text-ink-light/70 rounded-lg font-serif text-xs hover:bg-ink/5 transition-colors"
                >
                  <Download size={12} />
                  导出
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center justify-center gap-1.5 py-2.5 bg-paper border border-ink/15 text-ink-light/70 rounded-lg font-serif text-xs hover:bg-ink/5 transition-colors"
                >
                  <Upload size={12} />
                  导入
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImport}
                  className="hidden"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
