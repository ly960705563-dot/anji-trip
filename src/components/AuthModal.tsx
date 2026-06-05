import { useState } from 'react';
import { Mail, Lock, X, LogIn, UserPlus, KeyRound, LogOut, Cloud, CloudOff, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
}

export default function AuthModal({ open, onClose, initialMode = 'signin' }: AuthModalProps) {
  const { signIn, signUp, resetPassword, cloudEnabled } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      if (mode === 'signin') {
        const { error } = await signIn(email, password);
        if (error) setError(error);
        else onClose();
      } else if (mode === 'signup') {
        const { error, needsConfirm } = await signUp(email, password);
        if (error) setError(error);
        else if (needsConfirm) setInfo('注册成功！请前往邮箱点击确认链接后登录。');
        else onClose();
      } else {
        const { error } = await resetPassword(email);
        if (error) setError(error);
        else setInfo('重置链接已发送到邮箱，请查收。');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-ink/40 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-6"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-md bg-paper rounded-t-2xl md:rounded-2xl overflow-hidden animate-fadeIn"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 border-b border-ink/5 flex items-center justify-between">
          <h3 className="font-serif text-xl text-ink flex items-center gap-2">
            {mode === 'signup' ? <UserPlus size={18} className="text-moss" /> :
             mode === 'reset' ? <KeyRound size={18} className="text-moss" /> :
             <LogIn size={18} className="text-moss" />}
            {mode === 'signup' ? '注册账号' : mode === 'reset' ? '重置密码' : '登录账号'}
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-ink/5 text-ink-light/60"
            aria-label="关闭"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="p-6 space-y-3">
          {!cloudEnabled && (
            <div className="p-3 rounded-lg bg-autumn/10 border border-autumn/30 flex items-start gap-2">
              <CloudOff size={14} className="text-autumn mt-0.5 shrink-0" />
              <p className="text-xs text-ink-light/80">
                云端未配置（缺少 <code className="text-[10px]">.env</code>），将以本地模式浏览。
              </p>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-serif text-ink-light/50 mb-1">邮箱</label>
            <div className="relative">
              <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-light/40" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full pl-9 pr-3 py-2.5 bg-paper border border-ink/15 rounded-lg text-sm font-serif focus:outline-none focus:border-moss"
              />
            </div>
          </div>

          {mode !== 'reset' && (
            <div>
              <label className="block text-[10px] font-serif text-ink-light/50 mb-1">
                密码 {mode === 'signup' && <span className="text-ink-light/40">（至少 6 位）</span>}
              </label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-light/40" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  placeholder="••••••"
                  className="w-full pl-9 pr-3 py-2.5 bg-paper border border-ink/15 rounded-lg text-sm font-serif focus:outline-none focus:border-moss"
                />
              </div>
            </div>
          )}

          {error && (
            <p className="text-xs text-plum bg-plum/10 border border-plum/20 rounded-lg p-2">{error}</p>
          )}
          {info && (
            <p className="text-xs text-moss bg-moss/10 border border-moss/20 rounded-lg p-2">{info}</p>
          )}

          <button
            type="submit"
            disabled={busy || !cloudEnabled}
            className="w-full py-2.5 bg-moss text-paper rounded-lg font-serif text-sm hover:bg-moss/90 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            {busy ? <Loader2 size={14} className="animate-spin" /> :
             mode === 'signup' ? <UserPlus size={14} /> :
             mode === 'reset' ? <KeyRound size={14} /> :
             <LogIn size={14} />}
            {mode === 'signup' ? '注册并登录' : mode === 'reset' ? '发送重置链接' : '登录'}
          </button>

          <div className="text-center text-xs text-ink-light/60 space-y-1 pt-1">
            {mode === 'signin' && (
              <>
                <button type="button" onClick={() => { setMode('signup'); setError(null); setInfo(null); }} className="hover:text-moss">
                  没有账号？去注册
                </button>
                <span className="block">
                  <button type="button" onClick={() => { setMode('reset'); setError(null); setInfo(null); }} className="hover:text-moss">
                    忘记密码
                  </button>
                </span>
              </>
            )}
            {mode === 'signup' && (
              <button type="button" onClick={() => { setMode('signin'); setError(null); setInfo(null); }} className="hover:text-moss">
                已有账号？去登录
              </button>
            )}
            {mode === 'reset' && (
              <button type="button" onClick={() => { setMode('signin'); setError(null); setInfo(null); }} className="hover:text-moss">
                返回登录
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export function UserMenu() {
  const { user, signOut, cloudEnabled } = useAuth();
  const [open, setOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  if (!cloudEnabled) {
    return (
      <button
        onClick={() => setAuthOpen(true)}
        className="fixed top-3 right-3 z-40 px-2.5 py-1.5 rounded-full bg-paper border border-autumn/30 text-[10px] font-serif text-autumn hover:bg-autumn/5 flex items-center gap-1 shadow-subtle"
        title="云端未配置 - 点击查看说明"
      >
        <CloudOff size={11} />
        本地模式
      </button>
    );
  }

  if (!user) {
    return (
      <>
        <button
          onClick={() => setAuthOpen(true)}
          className="fixed top-3 right-3 z-40 px-3 py-1.5 rounded-full bg-moss text-paper text-[11px] font-serif hover:bg-moss/90 flex items-center gap-1 shadow-card"
        >
          <LogIn size={11} />
          登录
        </button>
        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} initialMode="signin" />
      </>
    );
  }

  const display = user.email?.split('@')[0] || '游客';

  return (
    <>
      <div className="fixed top-3 right-3 z-40 flex items-center gap-1.5">
        <button
          onClick={() => setOpen(o => !o)}
          className="px-3 py-1.5 rounded-full bg-paper border border-moss/30 text-[11px] font-serif text-ink hover:bg-moss/5 flex items-center gap-1.5 shadow-subtle"
        >
          <span className="w-5 h-5 rounded-full bg-moss text-paper flex items-center justify-center text-[10px]">
            {display[0]?.toUpperCase()}
          </span>
          {display}
        </button>
        {open && (
          <div
            className="absolute right-0 top-10 w-56 bg-paper rounded-xl shadow-card border border-ink/5 py-1 animate-fadeIn"
            onMouseLeave={() => setOpen(false)}
          >
            <div className="px-3 py-2 border-b border-ink/5">
              <p className="text-[10px] text-ink-light/50">已登录</p>
              <p className="text-xs text-ink truncate">{user.email}</p>
            </div>
            <button
              onClick={() => { setOpen(false); signOut(); }}
              className="w-full px-3 py-2 text-left text-xs font-serif text-ink-light/80 hover:bg-ink/5 flex items-center gap-1.5"
            >
              <LogOut size={12} />
              退出登录
            </button>
          </div>
        )}
      </div>
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} initialMode="signin" />
    </>
  );
}
