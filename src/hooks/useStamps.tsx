import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { storage } from '../utils/storage';
import { supabase, isCloudEnabled } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const STAMPS_KEY = 'stamps';
const HIDDEN_STAMPS_KEY = 'hidden_stamps_visited';

// 12 枚印章定义
export const STAMPS = [
  { id: 'jiangjun', name: '将军关·漂', desc: '完成将军关漂流', day: 1, color: '#5a8a5a' },
  { id: 'baofu', name: '报福·食', desc: '在报福用一餐农家菜', day: 1, color: '#c4854a' },
  { id: 'minsu', name: '竹海·宿', desc: '入住竹海民宿', day: 1, color: '#6a9a8a' },
  { id: 'g318', name: '318·观', desc: '在 318 观景台守候日落', day: 1, color: '#b85656' },
  { id: 'farm', name: '夜宴·笋', desc: '品尝百笋宴', day: 1, color: '#c4854a' },
  { id: 'xiaohang', name: '小杭坑·溪', desc: '在小杭坑溯溪', day: 2, color: '#5a8a5a' },
  { id: 'shenlan', name: '深蓝·境', desc: '在深蓝计划打卡', day: 2, color: '#6a9a8a' },
  { id: 'hangzhou', name: '归·杭', desc: '平安返杭', day: 2, color: '#4a4a4a' },
];

// 隐藏款
const HIDDEN_STAMPS = [
  { id: 'yucun', name: '余村·两山', desc: '顺道打卡两山理论发源地' },
  { id: 'midnight', name: '夜·萤火', desc: '连续 3 天访问解锁' },
  { id: 'earlybird', name: '晨·云海', desc: '5:00 前打开页面' },
  { id: 'collector', name: '集·全', desc: '集齐 12 枚基础印章' },
];

interface StampsContextValue {
  collected: string[];
  hiddenCollected: string[];
  lastCollected: string | null;
  collect: (id: string) => void;
  reset: () => void;
  stamps: typeof STAMPS;
  hiddenStamps: typeof HIDDEN_STAMPS;
  syncing: boolean;
}

const StampsContext = createContext<StampsContextValue | null>(null);

export function StampsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const cloud = isCloudEnabled() && !!user;
  const [collected, setCollected] = useState<string[]>(() => storage.get<string[]>(STAMPS_KEY, []));
  const [hiddenCollected, setHiddenCollected] = useState<string[]>(() => storage.get<string[]>(HIDDEN_STAMPS_KEY, []));
  const [lastCollected, setLastCollected] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  // 登录时从云端拉取
  useEffect(() => {
    if (!cloud || !user || !supabase) return;
    setSyncing(true);
    (async () => {
      const [{ data: stampRows, error: e1 }, { data: hiddenRows, error: e2 }] = await Promise.all([
        supabase.from('stamps').select('id').eq('user_id', user.id),
        supabase.from('hidden_stamps').select('id').eq('user_id', user.id),
      ]);
      if (!e1 && stampRows) {
        const ids = stampRows.map((r: any) => r.id);
        setCollected(ids);
        storage.set(STAMPS_KEY, ids);
      }
      if (!e2 && hiddenRows) {
        const ids = hiddenRows.map((r: any) => r.id);
        setHiddenCollected(ids);
        storage.set(HIDDEN_STAMPS_KEY, ids);
      }
      setSyncing(false);
    })();
  }, [cloud, user]);

  // 持久化到本地 + 推送到云
  useEffect(() => {
    storage.set(STAMPS_KEY, collected);
    if (cloud && user && supabase && collected.length > 0) {
      // 增量同步：删除该用户全部后重新插入（简单可靠）
      supabase.from('stamps').delete().eq('user_id', user.id).then(() => {
        supabase.from('stamps').insert(collected.map(id => ({ id, user_id: user.id }))).then(() => {});
      });
    }
  }, [collected, cloud, user]);

  useEffect(() => {
    storage.set(HIDDEN_STAMPS_KEY, hiddenCollected);
    if (cloud && user && supabase && hiddenCollected.length > 0) {
      supabase.from('hidden_stamps').delete().eq('user_id', user.id).then(() => {
        supabase.from('hidden_stamps').insert(hiddenCollected.map(id => ({ id, user_id: user.id }))).then(() => {});
      });
    }
  }, [hiddenCollected, cloud, user]);

  // 收集一枚
  const collect = useCallback((id: string) => {
    setCollected(prev => {
      if (prev.includes(id)) return prev;
      setLastCollected(id);
      setTimeout(() => setLastCollected(null), 2500);
      return [...prev, id];
    });
  }, []);

  // 检查隐藏款：集齐基础款 → 解锁「集·全」
  useEffect(() => {
    if (collected.length >= STAMPS.length && !hiddenCollected.includes('collector')) {
      setHiddenCollected(prev => [...prev, 'collector']);
    }
  }, [collected, hiddenCollected]);

  // 检查隐藏款：连续访问
  useEffect(() => {
    const lastVisit = storage.get<number>('last_visit', 0);
    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;
    if (lastVisit && now - lastVisit < 3 * oneDayMs && now - lastVisit > 0) {
      const visits = storage.get<number[]>('visit_history', []);
      const recent = visits.filter(t => now - t < 3 * oneDayMs);
      if (recent.length >= 3 && !hiddenCollected.includes('midnight')) {
        setHiddenCollected(prev => [...prev, 'midnight']);
      }
    }
  }, [hiddenCollected]);

  // 重置：清空所有
  const reset = useCallback(() => {
    setCollected([]);
    setHiddenCollected([]);
    storage.remove(STAMPS_KEY);
    storage.remove(HIDDEN_STAMPS_KEY);
    if (cloud && user && supabase) {
      supabase.from('stamps').delete().eq('user_id', user.id).then(() => {});
      supabase.from('hidden_stamps').delete().eq('user_id', user.id).then(() => {});
    }
  }, [cloud, user]);

  return (
    <StampsContext.Provider value={{ collected, hiddenCollected, lastCollected, collect, reset, stamps: STAMPS, hiddenStamps: HIDDEN_STAMPS, syncing }}>
      {children}
    </StampsContext.Provider>
  );
}

export function useStamps() {
  const ctx = useContext(StampsContext);
  if (!ctx) {
    throw new Error('useStamps must be used within <StampsProvider>');
  }
  return ctx;
}
