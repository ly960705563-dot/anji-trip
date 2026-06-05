import { useState, useEffect, useCallback } from 'react';
import { storage } from '../utils/storage';
import { itineraryData, DayItinerary } from '../data/itinerary';

const CUSTOM_KEY = 'custom_itinerary';
const CHECKED_KEY = 'checked_activities';

export interface CustomActivity {
  id?: string;
  time: string;
  title: string;
  description: string;
  location?: string;
  tips?: string;
  type: 'transport' | 'food' | 'activity' | 'view';
  attractionId?: string;
}

export function useCustomItinerary() {
  const [checked, setChecked] = useState<Record<string, boolean>>(() => 
    storage.get<Record<string, boolean>>(CHECKED_KEY, {})
  );
  const [custom, setCustom] = useState<DayItinerary[] | null>(() => 
    storage.get<DayItinerary[] | null>(CUSTOM_KEY, null)
  );

  useEffect(() => {
    storage.set(CHECKED_KEY, checked);
  }, [checked]);

  useEffect(() => {
    storage.set(CUSTOM_KEY, custom);
  }, [custom]);

  const toggleChecked = useCallback((activityId: string) => {
    setChecked(prev => ({ ...prev, [activityId]: !prev[activityId] }));
  }, []);

  const resetCustom = useCallback(() => {
    setCustom(null);
    setChecked({});
    storage.remove(CUSTOM_KEY);
    storage.remove(CHECKED_KEY);
  }, []);

  const moveActivity = useCallback((day: number, slot: 'morning' | 'afternoon' | 'evening', fromIdx: number, direction: 'up' | 'down') => {
    setCustom(prev => {
      const base = prev || JSON.parse(JSON.stringify(itineraryData));
      const list = base.find(d => d.day === day)?.[slot];
      if (!list) return prev;
      const newIdx = direction === 'up' ? fromIdx - 1 : fromIdx + 1;
      if (newIdx < 0 || newIdx >= list.length) return prev;
      [list[fromIdx], list[newIdx]] = [list[newIdx], list[fromIdx]];
      return [...base];
    });
  }, []);

  const deleteActivity = useCallback((day: number, slot: 'morning' | 'afternoon' | 'evening', idx: number) => {
    setCustom(prev => {
      const base = prev || JSON.parse(JSON.stringify(itineraryData));
      const dayData = base.find(d => d.day === day);
      if (!dayData) return prev;
      dayData[slot] = dayData[slot].filter((_, i) => i !== idx);
      return [...base];
    });
  }, []);

  const editActivity = useCallback((
    day: number,
    slot: 'morning' | 'afternoon' | 'evening',
    idx: number,
    patch: Partial<Omit<CustomActivity, 'id'>>
  ) => {
    setCustom(prev => {
      const base = prev || JSON.parse(JSON.stringify(itineraryData));
      const list = base.find(d => d.day === day)?.[slot];
      if (!list || !list[idx]) return prev;
      const merged = { ...list[idx], ...patch };
      // 兜底 id（如果原数据没有）
      if (!merged.id) merged.id = `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      list[idx] = merged;
      return [...base];
    });
  }, []);

  const addActivity = useCallback((
    day: number,
    slot: 'morning' | 'afternoon' | 'evening',
    activity: Omit<CustomActivity, 'id'>
  ) => {
    setCustom(prev => {
      const base = prev || JSON.parse(JSON.stringify(itineraryData));
      const dayData = base.find(d => d.day === day);
      if (!dayData) return prev;
      const newAct: CustomActivity = { ...activity, id: `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}` };
      dayData[slot] = [...dayData[slot], newAct];
      return [...base];
    });
  }, []);

  // 导出为纯文本
  const exportText = useCallback(() => {
    const data = custom || itineraryData;
    const lines: string[] = ['【安吉两日游攻略】', ''];
    data.forEach(day => {
      lines.push(`━━ Day ${day.day} · ${day.theme} ━━`);
      lines.push(day.subtitle);
      lines.push('');
      const slots: [string, typeof day.morning][] = [
        ['清晨', day.morning],
        ['午后', day.afternoon],
        ['夜晚', day.evening],
      ];
      slots.forEach(([label, acts]) => {
        if (acts.length === 0) return;
        lines.push(`【${label}】`);
        acts.forEach((a, i) => {
          const checkedMark = checked[`${day.day}-${label}-${i}`] ? '✓' : '☐';
          lines.push(`${checkedMark} ${a.time} ${a.title}`);
          if (a.location) lines.push(`   📍 ${a.location}`);
          if (a.tips) lines.push(`   💡 ${a.tips}`);
        });
        lines.push('');
      });
    });
    lines.push('—— 来自安吉水墨攻略');
    return lines.join('\n');
  }, [custom, checked]);

  const copyToClipboard = useCallback(async () => {
    const text = exportText();
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }, [exportText]);

  const exportJSON = useCallback(() => {
    const data = custom || itineraryData;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `安吉行程-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [custom]);

  return {
    checked,
    toggleChecked,
    custom: custom || itineraryData,
    isCustom: custom !== null,
    resetCustom,
    moveActivity,
    deleteActivity,
    editActivity,
    addActivity,
    exportText,
    copyToClipboard,
    exportJSON,
  };
}
