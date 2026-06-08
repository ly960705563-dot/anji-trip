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

// 印章数据结构：有 image_url 才算已打卡
export interface StampData {
  id: string;
  image_url?: string;
}

interface StampsContextValue {
  stamps: typeof STAMPS;
  hiddenStamps: typeof HIDDEN_STAMPS;
  stampData: StampData[];           // 带照片 URL 的印章数据
  collected: string[];              // 已打卡的印章 ID 列表（有照片的）
  hiddenCollected: string[];
  lastCollected: string | null;
  uploadStampPhoto: (id: string, file: File) => Promise<{ success: boolean; error?: string }>;
  deleteStampPhoto: (id: string) => Promise<void>;
  reset: () => void;
  syncing: boolean;
}

const StampsContext = createContext<StampsContextValue | null>(null);

export function StampsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const cloud = isCloudEnabled() && !!user;
  const [stampData, setStampData] = useState<StampData[]>(() => storage.get<StampData[]>(STAMPS_KEY, []));
  const [hiddenCollected, setHiddenCollected] = useState<string[]>(() => storage.get<string[]>(HIDDEN_STAMPS_KEY, []));
  const [lastCollected, setLastCollected] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  // 已打卡 = 有 image_url 的印章
  const collected = stampData.filter(s => s.image_url).map(s => s.id);

  // 登录时从云端拉取
  useEffect(() => {
    if (!cloud || !user || !supabase) return;
    setSyncing(true);
    (async () => {
      const [{ data: stampRows, error: e1 }, { data: hiddenRows, error: e2 }] = await Promise.all([
        supabase.from('stamps').select('id, image_url').eq('user_id', user.id),
        supabase.from('hidden_stamps').select('id').eq('user_id', user.id),
      ]);
      if (!e1 && stampRows) {
        setStampData(stampRows);
        storage.set(STAMPS_KEY, stampRows);
      }
      if (!e2 && hiddenRows) {
        const ids = hiddenRows.map((r: any) => r.id);
        setHiddenCollected(ids);
        storage.set(HIDDEN_STAMPS_KEY, ids);
      }
      setSyncing(false);
    })();
  }, [cloud, user]);

  // 上传印章照片
  const uploadStampPhoto = useCallback(async (id: string, file: File): Promise<{ success: boolean; error?: string }> => {
    if (!user || !supabase) {
      return { success: false, error: '请先登录' };
    }

    try {
      // 1. 上传图片到 Storage
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `stamps/${user.id}/${id}.${ext}`;
      const { error: uploadError } = await supabase.storage.from('memories').upload(path, file, {
        upsert: true,
        contentType: file.type,
      });
      if (uploadError) throw uploadError;

      // 2. 获取公开 URL
      const { data: { publicUrl } } = supabase.storage.from('memories').getPublicUrl(path);

      // 3. 写入/更新 stamps 表
      const { error: dbError } = await supabase
        .from('stamps')
        .upsert({ id, user_id: user.id, image_url: publicUrl }, { onConflict: 'id,user_id' });
      if (dbError) throw dbError;

      // 4. 更新本地状态
      setStampData(prev => {
        const exists = prev.find(s => s.id === id);
        const newData = exists
          ? prev.map(s => s.id === id ? { ...s, image_url: publicUrl } : s)
          : [...prev, { id, image_url: publicUrl }];
        storage.set(STAMPS_KEY, newData);
        return newData;
      });

      // 5. 触发收集动画
      setLastCollected(id);
      setTimeout(() => setLastCollected(null), 2500);

      return { success: true };
    } catch (err: any) {
      console.error('上传印章照片失败:', err);
      return { success: false, error: err?.message || '上传失败' };
    }
  }, [user]);

  // 删除印章照片
  const deleteStampPhoto = useCallback(async (id: string) => {
    if (!user || !supabase) return;

    const stamp = stampData.find(s => s.id === id);
    if (!stamp?.image_url) return;

    try {
      // 1. 从 Storage 删除
      const path = stamp.image_url.split('/memories/')[1];
      if (path) {
        await supabase.storage.from('memories').remove([path]);
      }

      // 2. 从数据库删除
      await supabase.from('stamps').delete().eq('id', id).eq('user_id', user.id);

      // 3. 更新本地状态
      setStampData(prev => {
        const newData = prev.filter(s => s.id !== id);
        storage.set(STAMPS_KEY, newData);
        return newData;
      });
    } catch (err) {
      console.error('删除印章照片失败:', err);
    }
  }, [user, stampData]);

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
  const reset = useCallback(async () => {
    if (cloud && user && supabase) {
      // 删除云端数据
      await supabase.from('stamps').delete().eq('user_id', user.id);
      await supabase.from('hidden_stamps').delete().eq('user_id', user.id);
    }
    setStampData([]);
    setHiddenCollected([]);
    storage.remove(STAMPS_KEY);
    storage.remove(HIDDEN_STAMPS_KEY);
  }, [cloud, user]);

  return (
    <StampsContext.Provider value={{
      stamps: STAMPS,
      hiddenStamps: HIDDEN_STAMPS,
      stampData,
      collected,
      hiddenCollected,
      lastCollected,
      uploadStampPhoto,
      deleteStampPhoto,
      reset,
      syncing,
    }}>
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
