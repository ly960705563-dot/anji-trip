import { useState, useEffect } from 'react';
import { Users, Link2, Copy, Check, QrCode } from 'lucide-react';
import { storage } from '../utils/storage';

interface CompanionState {
  enabled: boolean;
  shareId: string;
  votes: Record<string, number>; // 候选 id -> 票数
  myVotes: string[];
}

const COMPANION_KEY = 'companion_state';

// 生成短分享码
function genId() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export default function CompanionLink() {
  const [state, setState] = useState<CompanionState>(() => 
    storage.get<CompanionState>(COMPANION_KEY, { 
      enabled: false, 
      shareId: '', 
      votes: {}, 
      myVotes: [] 
    })
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    storage.set(COMPANION_KEY, state);
  }, [state]);

  const enable = () => {
    const id = genId();
    setState(s => ({ ...s, enabled: true, shareId: id }));
  };

  const disable = () => {
    setState(s => ({ ...s, enabled: false }));
  };

  const shareUrl = state.shareId 
    ? `${window.location.origin}/companion/${state.shareId}`
    : '';

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="fixed top-44 right-6 z-40">
      {state.enabled ? (
        <div className="bg-paper/95 backdrop-blur-md border border-ink/10 rounded-2xl shadow-card p-3 w-64">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Users size={12} className="text-moss" />
              <span className="text-xs font-serif text-ink">同行模式</span>
            </div>
            <button
              onClick={disable}
              className="text-[10px] text-ink-light/50 hover:text-plum"
            >
              关闭
            </button>
          </div>
          <p className="text-[10px] text-ink-light/60 mb-2">
            分享链接，朋友可同步查看
          </p>
          <div className="flex items-center gap-1.5 mb-2">
            <code className="flex-1 px-2 py-1 bg-ink/5 rounded text-[10px] font-mono truncate text-ink-light/80">
              /companion/{state.shareId}
            </code>
            <button
              onClick={handleCopy}
              className="p-1.5 rounded bg-moss/10 text-moss hover:bg-moss/15"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
            </button>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-ink-light/50">
            <span className="w-1.5 h-1.5 rounded-full bg-moss animate-pulse" />
            <span>已开启 · 0 人加入</span>
          </div>
        </div>
      ) : (
        <button
          onClick={enable}
          className="px-3 py-2 rounded-full bg-paper/95 backdrop-blur-md border border-ink/10 shadow-subtle text-xs font-serif text-ink-light/70 hover:text-ink hover:border-moss/30 transition-all flex items-center gap-1.5"
        >
          <Link2 size={12} />
          开启同行
        </button>
      )}
    </div>
  );
}
