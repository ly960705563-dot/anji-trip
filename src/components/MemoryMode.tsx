import { useState, useEffect, useRef } from 'react';
import { Award, Camera, MapPin, Sparkles, X, Download, Plus, Trash2, Pencil, BookHeart, Check, ImageIcon, Loader2 } from 'lucide-react';
import { useStamps } from '../hooks/useStamps';
import { itineraryStorage, storage } from '../utils/storage';
import { useAuth } from '../contexts/AuthContext';
import { useCloudData, uploadMemoryImage } from '../hooks/useCloudData';
import { supabase, isCloudEnabled } from '../lib/supabase';

interface MemoryEntry {
  id: string;
  title: string;
  content: string;
  date: string;
  emoji?: string;
  imageUrl?: string;
}

const MEMORY_KEY = 'memory_entries';

const EMOJI_OPTIONS = ['📸', '🌅', '🍃', '🍵', '🌊', '🌙', '🏔', '🐾', '✨', '🎋'];

const newId = () => `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

export default function MemoryMode() {
  const { collected, stamps } = useStamps();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<MemoryEntry[]>(() => storage.get<MemoryEntry[]>(MEMORY_KEY, []));
  const [editing, setEditing] = useState<MemoryEntry | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const { pushAll } = useCloudData<MemoryEntry>({
    localKey: MEMORY_KEY,
    table: 'memory_entries',
    transform: (row: any) => ({
      id: row.id,
      title: row.title,
      content: row.content,
      date: row.entry_date,
      emoji: row.emoji,
      imageUrl: row.image_url,
    }),
    inverseTransform: (e: MemoryEntry) => ({
      id: e.id,
      title: e.title,
      content: e.content,
      entry_date: e.date,
      emoji: e.emoji,
      image_url: e.imageUrl,
    }),
  });

  // 登录用户：进入时从云端拉取
  useEffect(() => {
    if (!user || !supabase) return;
    setSyncing(true);
    supabase
      .from('memory_entries')
      .select('*')
      .eq('user_id', user.id)
      .order('entry_date', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) {
          const mapped: MemoryEntry[] = data.map((row: any) => ({
            id: row.id,
            title: row.title || '',
            content: row.content || '',
            date: row.entry_date,
            emoji: row.emoji || '📸',
            imageUrl: row.image_url,
          }));
          setEntries(mapped);
          storage.set(MEMORY_KEY, mapped);
        }
        setSyncing(false);
      });
  }, [user]);

  // 本地存储持久化 + 推送到云
  useEffect(() => {
    storage.set(MEMORY_KEY, entries);
    if (user) {
      // 异步推送
      pushAll(entries).catch(() => {});
    }
  }, [entries, user, pushAll]);

  const lastVisit = itineraryStorage.getLastVisit();
  const daysSince = lastVisit > 0 ? Math.floor((Date.now() - lastVisit) / (24 * 60 * 60 * 1000)) : 0;

  if (collected.length === 0 && entries.length === 0) return null;

  const visitedAttractions = stamps.filter(s => collected.includes(s.id));

  const startAdd = () => {
    setEditing({ id: newId(), title: '', content: '', date: new Date().toISOString().split('T')[0], emoji: '📸' });
    setShowForm(true);
  };

  const startEdit = (e: MemoryEntry) => {
    setEditing({ ...e });
    setShowForm(true);
  };

  const saveEntry = () => {
    if (!editing) return;
    if (!editing.title.trim() && !editing.content.trim()) {
      alert('请填写标题或内容');
      return;
    }
    const exists = entries.some(e => e.id === editing.id);
    if (exists) {
      setEntries(prev => prev.map(e => e.id === editing.id ? editing : e));
    } else {
      setEntries(prev => [editing, ...prev]);
    }
    setEditing(null);
    setShowForm(false);
  };

  const deleteEntry = (id: string) => {
    if (!confirm('删除这条回忆？')) return;
    setEntries(prev => prev.filter(e => e.id !== id));
    // 同步从云端删除
    if (user && supabase) {
      supabase.from('memory_entries').delete().eq('id', id).eq('user_id', user.id).then(() => {});
    }
  };

  // 图片上传处理
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    if (!user) {
      alert('上传图片需要先登录');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('图片需小于 5MB');
      e.target.value = '';
      return;
    }
    setUploading(true);
    try {
      const url = await uploadMemoryImage(file, user.id);
      if (url) {
        setEditing({ ...editing, imageUrl: url });
      } else {
        alert('上传失败，请稍后再试');
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed top-32 right-6 z-40 px-3.5 py-2.5 rounded-full bg-paper border-2 border-autumn/40 shadow-card text-xs font-serif text-autumn hover:bg-autumn/5 hover:border-autumn hover:shadow-lg transition-all flex items-center gap-1.5"
        title="打开旅程回顾"
      >
        <Camera size={13} />
        <span className="font-medium">旅程回顾</span>
        {(collected.length > 0 || entries.length > 0) && (
          <span className="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-autumn text-paper text-[10px] font-serif flex items-center justify-center font-medium">
            {collected.length + entries.length}
          </span>
        )}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-6"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full md:max-w-2xl max-h-[90vh] bg-paper rounded-t-2xl md:rounded-2xl overflow-hidden flex flex-col animate-fadeIn"
            onClick={e => e.stopPropagation()}
          >
            <div
              className="relative p-8 text-paper"
              style={{
                background: 'linear-gradient(135deg, #1f3a2a 0%, #2a5040 50%, #3a6450 100%)'
              }}
            >
              <button
                onClick={() => setOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-paper/10"
                aria-label="关闭"
              >
                <X size={18} />
              </button>
              <Sparkles size={20} className="text-autumn mb-3" />
              <h3 className="font-serif text-2xl mb-1 flex items-center gap-2">
                我的安吉记忆
                {syncing && <Loader2 size={14} className="animate-spin text-autumn" />}
                {user && !syncing && <span className="text-[10px] font-normal text-paper/60">· 云端已登录</span>}
              </h3>
              <p className="text-paper/70 text-sm">
                {daysSince > 0 ? `${daysSince} 天前的旅程` : '今天的旅程'} · 已收集 {collected.length}/{stamps.length} 枚印章
                {entries.length > 0 && ` · ${entries.length} 条手记`}
              </p>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {visitedAttractions.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-serif text-ink mb-3 flex items-center gap-2">
                    <MapPin size={14} className="text-moss" />
                    你到过的景
                  </h4>
                  <div className="space-y-2">
                    {visitedAttractions.map(a => (
                      <div key={a.id} className="flex items-center gap-3 p-3 rounded-lg bg-moss/5 border border-moss/15">
                        <div className="w-8 h-8 rounded-lg bg-moss/20 flex items-center justify-center shrink-0">
                          <Award size={14} className="text-moss" />
                        </div>
                        <div>
                          <p className="text-sm font-serif text-ink">{a.name}</p>
                          <p className="text-xs text-ink-light/60">{a.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 用户手记 */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-serif text-ink flex items-center gap-2">
                    <BookHeart size={14} className="text-moss" />
                    我的手记
                  </h4>
                  <button
                    onClick={startAdd}
                    className="flex items-center gap-1 text-[11px] font-serif text-ink-light/60 hover:text-moss"
                  >
                    <Plus size={11} />
                    新增回忆
                  </button>
                </div>

                {entries.length === 0 ? (
                  <button
                    onClick={startAdd}
                    className="w-full p-6 rounded-xl border border-dashed border-ink/15 text-ink-light/40 hover:border-moss/40 hover:text-moss text-xs font-serif transition-colors flex flex-col items-center gap-1.5"
                  >
                    <BookHeart size={20} />
                    <span>记录第一段旅程感悟</span>
                    <span className="text-[10px] opacity-70">可写文字、起个标题、加个表情</span>
                  </button>
                ) : (
                  <div className="space-y-2">
                    {entries.map(e => (
                      <div key={e.id} className="p-3 rounded-lg bg-paper border border-ink/5 group">
                        <div className="flex items-start gap-2.5">
                          <span className="text-2xl leading-none shrink-0">{e.emoji || '📸'}</span>
                          <div className="flex-1 min-w-0">
                            {e.title && <p className="text-sm font-serif text-ink mb-1">{e.title}</p>}
                            {e.imageUrl && (
                              <img
                                src={e.imageUrl}
                                alt=""
                                className="w-full h-32 object-cover rounded-lg mb-2 border border-ink/10"
                                loading="lazy"
                              />
                            )}
                            {e.content && <p className="text-xs text-ink-light/70 whitespace-pre-wrap leading-relaxed">{e.content}</p>}
                            <p className="text-[10px] text-ink-light/40 mt-1.5 flex items-center gap-1.5">
                              {e.date}
                              {user && e.imageUrl && <span className="text-moss">· 已同步</span>}
                            </p>
                          </div>
                          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => startEdit(e)}
                              className="p-1 rounded text-ink-light/40 hover:text-moss hover:bg-moss/5"
                              aria-label="编辑"
                            >
                              <Pencil size={11} />
                            </button>
                            <button
                              onClick={() => deleteEntry(e.id)}
                              className="p-1 rounded text-ink-light/40 hover:text-plum hover:bg-plum/5"
                              aria-label="删除"
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mb-6">
                <h4 className="text-sm font-serif text-ink mb-3">📊 这趟旅程的数据</h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-water/5 border border-water/15 text-center">
                    <p className="text-2xl font-serif text-water">{collected.length}</p>
                    <p className="text-xs text-ink-light/60 mt-1">印章</p>
                  </div>
                  <div className="p-3 rounded-xl bg-moss/5 border border-moss/15 text-center">
                    <p className="text-2xl font-serif text-moss">{Math.round(collected.length / stamps.length * 100)}%</p>
                    <p className="text-xs text-ink-light/60 mt-1">完成度</p>
                  </div>
                  <div className="p-3 rounded-xl bg-autumn/5 border border-autumn/15 text-center">
                    <p className="text-2xl font-serif text-autumn">{daysSince > 0 ? daysSince : 0}</p>
                    <p className="text-xs text-ink-light/60 mt-1">天前</p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-gradient-to-br from-moss/5 to-water/5 border border-moss/15">
                <p className="text-xs font-serif text-ink-light/60 mb-1">AI 文案</p>
                <p className="text-sm text-ink leading-relaxed italic font-serif">
                  "{visitedAttractions.length} 个地方，{visitedAttractions.map(a => a.name.split('·')[1] || a.name).join('、')}……
                  安吉用 108 万亩竹海，温柔地接住你。
                  期待下次再来，把剩下的印章也集齐。"
                </p>
              </div>
            </div>

            <div className="p-4 border-t border-ink/5 grid grid-cols-2 gap-2">
              <button
                onClick={() => alert('已生成长图，可分享到朋友圈')}
                className="flex items-center justify-center gap-2 py-3 bg-ink text-paper rounded-lg font-serif text-sm hover:bg-ink-light transition-colors"
              >
                <Download size={14} />
                生成长图
              </button>
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: '我的安吉记忆', text: '我在安吉收集了 ' + collected.length + ' 枚印章' });
                  } else {
                    navigator.clipboard.writeText('我在安吉收集了 ' + collected.length + ' 枚印章');
                    alert('已复制到剪贴板');
                  }
                }}
                className="flex items-center justify-center gap-2 py-3 bg-paper border border-ink/20 text-ink rounded-lg font-serif text-sm hover:bg-ink/5 transition-colors"
              >
                分享给朋友
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 新增 / 编辑手记 */}
      {showForm && editing && (
        <div
          className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-6"
          onClick={() => { setShowForm(false); setEditing(null); }}
        >
          <div
            className="w-full md:max-w-md bg-paper rounded-t-2xl md:rounded-2xl overflow-hidden flex flex-col animate-fadeIn"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-5 border-b border-ink/5 flex items-center justify-between">
              <h3 className="font-serif text-lg text-ink flex items-center gap-2">
                <BookHeart size={16} className="text-moss" />
                {entries.some(e => e.id === editing.id) ? '编辑回忆' : '新增回忆'}
              </h3>
              <button
                onClick={() => { setShowForm(false); setEditing(null); }}
                className="p-2 rounded-full hover:bg-ink/5 text-ink-light/60"
                aria-label="关闭"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <div>
                <label className="block text-[10px] font-serif text-ink-light/50 mb-1.5">表情</label>
                <div className="flex flex-wrap gap-1.5">
                  {EMOJI_OPTIONS.map(em => (
                    <button
                      key={em}
                      onClick={() => setEditing({ ...editing, emoji: em })}
                      className={`w-9 h-9 rounded-lg text-xl flex items-center justify-center transition-all ${
                        editing.emoji === em ? 'bg-moss/15 ring-2 ring-moss/40' : 'bg-ink/5 hover:bg-ink/10'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-serif text-ink-light/50 mb-1">日期</label>
                <input
                  type="date"
                  value={editing.date}
                  onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                  className="w-full px-3 py-2 bg-paper border border-ink/15 rounded-lg text-xs font-serif focus:outline-none focus:border-moss"
                />
              </div>

              <div>
                <label className="block text-[10px] font-serif text-ink-light/50 mb-1">标题（可选）</label>
                <input
                  type="text"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="如：报福的笋干面真香"
                  className="w-full px-3 py-2 bg-paper border border-ink/15 rounded-lg text-xs font-serif focus:outline-none focus:border-moss"
                />
              </div>

              <div>
                <label className="block text-[10px] font-serif text-ink-light/50 mb-1">内容</label>
                <textarea
                  value={editing.content}
                  onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                  rows={5}
                  placeholder="今天看到了什么、想到了什么..."
                  className="w-full px-3 py-2 bg-paper border border-ink/15 rounded-lg text-xs font-serif focus:outline-none focus:border-moss resize-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-serif text-ink-light/50 mb-1.5">配图（可选，需登录）</label>
                {editing.imageUrl ? (
                  <div className="relative">
                    <img
                      src={editing.imageUrl}
                      alt=""
                      className="w-full h-40 object-cover rounded-lg border border-ink/10"
                    />
                    <button
                      onClick={() => setEditing({ ...editing, imageUrl: undefined })}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-ink/70 text-paper flex items-center justify-center hover:bg-ink"
                      aria-label="移除图片"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="flex flex-col items-center gap-1 py-3 rounded-lg border border-dashed border-ink/20 text-ink-light/60 hover:border-moss/40 hover:text-moss text-[11px] font-serif transition-colors disabled:opacity-50"
                    >
                      {uploading ? <Loader2 size={16} className="animate-spin" /> : <ImageIcon size={16} />}
                      {uploading ? '上传中...' : '从相册选择'}
                    </button>
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      disabled={uploading}
                      className="flex flex-col items-center gap-1 py-3 rounded-lg border border-dashed border-ink/20 text-ink-light/60 hover:border-moss/40 hover:text-moss text-[11px] font-serif transition-colors disabled:opacity-50"
                    >
                      <Camera size={16} />
                      拍照
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <input
                      ref={cameraInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>
                )}
                {!user && (
                  <p className="text-[10px] text-ink-light/40 mt-1.5">登录后可上传图片，会同步到云端</p>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-ink/5 bg-paper/50 flex items-center gap-2">
              <button
                onClick={() => { setShowForm(false); setEditing(null); }}
                className="flex-1 py-2.5 bg-paper border border-ink/15 text-ink-light/70 rounded-lg font-serif text-sm hover:bg-ink/5"
              >
                取消
              </button>
              <button
                onClick={saveEntry}
                className="flex-1 py-2.5 bg-moss text-paper rounded-lg font-serif text-sm hover:bg-moss/90 flex items-center justify-center gap-1.5"
              >
                <Check size={14} />
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
