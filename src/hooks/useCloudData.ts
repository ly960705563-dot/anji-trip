import { useEffect, useState, useCallback } from 'react';
import { supabase, isCloudEnabled } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { storage } from '../utils/storage';

interface UseCloudDataOptions<T> {
  localKey: string;
  table: string;
  userIdColumn?: string; // default 'user_id'
  transform?: (row: any) => T;
  inverseTransform?: (item: T) => any;
}

// 通用 hook：登录时从云端拉取并写入 localStorage，登出后回到本地
export function useCloudData<T>(options: UseCloudDataOptions<T>) {
  const { user } = useAuth();
  const cloud = isCloudEnabled() && !!user;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 登录用户进入时，从云端拉取并写入 localStorage
  useEffect(() => {
    if (!cloud || !user || !supabase) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      const { data, error } = await supabase
        .from(options.table)
        .select('*')
        .eq(options.userIdColumn || 'user_id', user.id);
      if (cancelled) return;
      if (error) {
        setError(error.message);
      } else if (data) {
        const items = options.transform
          ? data.map(options.transform)
          : (data as T[]);
        storage.set(options.localKey, items);
        // 触发更新事件，让监听此 key 的组件刷新
        window.dispatchEvent(new CustomEvent('cloud-sync', { detail: { key: options.localKey } }));
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [cloud, user, options.table, options.userIdColumn, options.localKey]);

  // 提供给组件调用：把数据推送到云端（建议先写 localStorage，再 sync）
  const pushItem = useCallback(async (item: any, op: 'upsert' | 'delete' = 'upsert') => {
    if (!cloud || !user || !supabase) return;
    const row = options.inverseTransform ? options.inverseTransform(item) : item;
    if (op === 'upsert') {
      const { error } = await supabase
        .from(options.table)
        .upsert({ ...row, [options.userIdColumn || 'user_id']: user.id });
      if (error) setError(error.message);
    } else {
      const idCol = Object.keys(row)[0];
      const { error } = await supabase
        .from(options.table)
        .delete()
        .eq(idCol, row[idCol])
        .eq(options.userIdColumn || 'user_id', user.id);
      if (error) setError(error.message);
    }
  }, [cloud, user, options.table, options.userIdColumn, options.inverseTransform]);

  const pushAll = useCallback(async (items: T[]) => {
    if (!cloud || !user || !supabase) return;
    // 简单做法：删全量 + 重新插入
    await supabase.from(options.table).delete().eq(options.userIdColumn || 'user_id', user.id);
    if (items.length === 0) return;
    const rows = items.map(it => ({
      ...(options.inverseTransform ? options.inverseTransform(it) : it as any),
      [options.userIdColumn || 'user_id']: user.id,
    }));
    const { error } = await supabase.from(options.table).insert(rows);
    if (error) setError(error.message);
  }, [cloud, user, options.table, options.userIdColumn, options.inverseTransform]);

  return { cloud, loading, error, pushItem, pushAll };
}

// 文件上传到 'memories' bucket
export async function uploadMemoryImage(file: File, userId: string): Promise<string | null> {
  if (!supabase) return null;
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `${userId}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from('memories')
    .upload(path, file, { upsert: false, contentType: file.type });
  if (error) {
    console.error('[upload]', error);
    return null;
  }
  const { data: { publicUrl } } = supabase.storage.from('memories').getPublicUrl(path);
  return publicUrl;
}
