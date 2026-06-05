// 简易 i18n 字典
// 完整 i18n 建议使用 react-i18next，本项目自实现以保持零依赖

export type Locale = 'zh' | 'en' | 'ja';

export const LOCALES: Array<{ value: Locale; label: string; flag: string }> = [
  { value: 'zh', label: '中文', flag: '中' },
  { value: 'en', label: 'English', flag: 'EN' },
  { value: 'ja', label: '日本語', flag: '日' },
];

const dict = {
  zh: {
    title: '安吉两日游攻略',
    subtitle: '水墨竹海之旅',
    back: '返回',
    share: '分享',
    copied: '已复制',
    dayPrefix: '第',
    daySuffix: '天',
    morning: '清晨',
    afternoon: '午后',
    evening: '夜晚',
    backHome: '回到首页',
    map: '地图',
    trip: '行程',
    overview: '行程概览',
    funFacts: '趣闻',
    culture: '人文',
    stories: '故事',
    tips: '贴士',
  },
  en: {
    title: 'Anji 2-Day Guide',
    subtitle: 'Ink & Bamboo Journey',
    back: 'Back',
    share: 'Share',
    copied: 'Copied',
    dayPrefix: 'Day',
    daySuffix: '',
    morning: 'Morning',
    afternoon: 'Afternoon',
    evening: 'Evening',
    backHome: 'Home',
    map: 'Map',
    trip: 'Trip',
    overview: 'Overview',
    funFacts: 'Facts',
    culture: 'Culture',
    stories: 'Stories',
    tips: 'Tips',
  },
  ja: {
    title: '安吉 2日間ガイド',
    subtitle: '水墨竹林の旅',
    back: '戻る',
    share: '共有',
    copied: 'コピー済',
    dayPrefix: '',
    daySuffix: '日目',
    morning: '朝',
    afternoon: '午後',
    evening: '夜',
    backHome: 'ホーム',
    map: '地図',
    trip: '旅程',
    overview: '概要',
    funFacts: '豆知識',
    culture: '文化',
    stories: '物語',
    tips: 'ヒント',
  },
};

export type DictKey = keyof typeof dict.zh;

import { useEffect, useState } from 'react';
import { storage } from '../utils/storage';

const LOCALE_KEY = 'locale';

export function useLocale() {
  const [locale, setLocaleState] = useState<Locale>(() => 
    storage.get<Locale>(LOCALE_KEY, 'zh')
  );

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : locale === 'ja' ? 'ja-JP' : 'en';
  }, [locale]);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    storage.set(LOCALE_KEY, l);
  };

  const t = (key: DictKey) => dict[locale][key] || dict.zh[key];

  return { locale, setLocale, t };
}
