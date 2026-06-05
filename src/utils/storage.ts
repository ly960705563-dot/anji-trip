// 通用 localStorage 工具
const STORAGE_PREFIX = 'anji_';

export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + key);
      if (raw === null) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },
  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch {
      // 静默失败（隐私模式或配额超限）
    }
  },
  remove(key: string): void {
    try {
      localStorage.removeItem(STORAGE_PREFIX + key);
    } catch {}
  },
};

// 行程 / 用户偏好存储
export const itineraryStorage = {
  touch: () => storage.set('last_visit', Date.now()),
  getLastVisit: () => storage.get<number>('last_visit', 0),
  setDepartureDate: (date: string | null) => storage.set('departure_date', date),
  getDepartureDate: () => storage.get<string | null>('departure_date', null),
  setChecklist: (items: Record<string, boolean>) => storage.set('checklist', items),
  getChecklist: () => storage.get<Record<string, boolean>>('checklist', {}),
  setCustomItinerary: (itinerary: any) => storage.set('custom_itinerary', itinerary),
  getCustomItinerary: () => storage.get<any | null>('custom_itinerary', null),
};
