/* ============================================================
   تم روشن / تاریک / سیستم
   ============================================================ */

import { store } from './utils.js';

export const THEMES = [
  { id: 'light', label: 'روشن', icon: 'sun' },
  { id: 'dark', label: 'تاریک', icon: 'moon' },
  { id: 'system', label: 'سیستم', icon: 'settings' },
];

export function getTheme() {
  return store.read('theme', 'light');
}

export function applyTheme(theme = getTheme()) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    const isDark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    meta.setAttribute('content', isDark ? '#0a1a20' : '#eef4f6');
  }
  return theme;
}

export function setTheme(theme) {
  store.write('theme', theme);
  applyTheme(theme);
  return theme;
}

export function initTheme() {
  applyTheme();
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const onChange = () => {
    if (getTheme() === 'system') applyTheme('system');
  };
  if (mq.addEventListener) mq.addEventListener('change', onChange);
  else if (mq.addListener) mq.addListener(onChange);
}
