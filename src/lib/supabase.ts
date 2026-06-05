import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!url || !anonKey) {
  // 不抛错，让未配置时仍能以本地模式跑（带提示）
  // eslint-disable-next-line no-console
  console.warn(
    '[Supabase] 未配置 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY，\n' +
    '复制 .env.example 为 .env 并填入 Supabase 项目的 URL 和 anon key。\n' +
    '未配置时数据将仅保存在浏览器本地（localStorage）。'
  );
}

export const supabase = (url && anonKey)
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export const isCloudEnabled = (): boolean => supabase !== null;
