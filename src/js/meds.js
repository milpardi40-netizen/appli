/* ============================================================
   داروها و یادآور واقعی مرورگر
   زمان‌ها به فرمت 24 ساعتهٔ «HH:MM» نگهداری می‌شوند و در نمایش
   با ارقام فارسی و نشانهٔ صبح/عصر خوانده می‌شوند.
   ============================================================ */

import { store, fa, uid } from './utils.js';
import { medicines as seedMeds } from './data.js';
import { emit } from './state.js';

/* ---------- نرمال‌سازی دادهٔ نمونه ---------- */
const REPEAT = {
  'هر روز': 'daily',
  'یک روز در میان': 'alternate',
  'هفته‌ای یک‌بار': 'weekly',
};

function seedList() {
  return seedMeds.map((m) => ({
    id: m.id,
    name: m.name,
    dose: m.dose,
    time: toLatinTime(m.time) || '08:00',
    repeat: REPEAT[m.repeat] || 'daily',
    duration: m.duration,
    instruction: m.instruction,
    remaining: m.remaining,
    start: isoDate(new Date()),
  }));
}

/** «۰۸:۰۰» → «08:00» */
export function toLatinTime(value) {
  const map = { '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9' };
  const latin = String(value || '').replace(/[۰-۹]/g, (d) => map[d]);
  const m = latin.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const mm = Number(m[2]);
  if (h > 23 || mm > 59) return null;
  return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/** «08:00» → «۸:۰۰ صبح» */
export function prettyTime(hm) {
  const [h, m] = hm.split(':').map(Number);
  const period = h < 12 ? 'صبح' : h < 17 ? 'ظهر' : h < 20 ? 'عصر' : 'شب';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${fa(h12)}:${fa(String(m).padStart(2, '0'))} ${period}`;
}

export const repeatLabel = (r) => ({ daily: 'هر روز', alternate: 'یک روز در میان', weekly: 'هفته‌ای یک‌بار' }[r] || 'هر روز');

export function isoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/* ---------- CRUD ---------- */
export function getMeds() {
  const saved = store.read('meds', null);
  if (!saved) {
    const seed = seedList();
    store.write('meds', seed);
    return seed;
  }
  return saved;
}

export function addMed(med) {
  const list = getMeds();
  const item = {
    id: uid(),
    name: med.name,
    dose: med.dose || '۱ عدد',
    time: toLatinTime(med.time) || '08:00',
    repeat: med.repeat || 'daily',
    duration: med.duration || '',
    instruction: med.instruction || 'طبق دستور پزشک',
    remaining: Number(med.remaining) || 30,
    start: isoDate(new Date()),
  };
  list.unshift(item);
  store.write('meds', list);
  emit();
  return item;
}

export function updateMed(id, patch) {
  const list = getMeds().map((m) => (m.id === id ? { ...m, ...patch } : m));
  store.write('meds', list);
  emit();
}

export function removeMed(id) {
  store.write('meds', getMeds().filter((m) => m.id !== id));
  emit();
}

/* ---------- مصرف روزانه ---------- */
const LOG_KEY = 'medLog';

function logAll() {
  return store.read(LOG_KEY, {});
}

export function takenToday(id) {
  return !!logAll()[isoDate(new Date())]?.[id];
}

export function markTaken(id, value = true) {
  const all = logAll();
  const today = isoDate(new Date());
  all[today] = { ...(all[today] || {}), [id]: value };
  store.write(LOG_KEY, all);
  emit();
}

export function toggleTaken(id) {
  markTaken(id, !takenToday(id));
}

export function dueToday(med, date = new Date()) {
  if (!med.start) return true;
  const start = new Date(`${med.start}T00:00:00`);
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const days = Math.round((day - new Date(start.getFullYear(), start.getMonth(), start.getDate())) / 86400000);
  if (days < 0) return false;
  if (med.repeat === 'alternate') return days % 2 === 0;
  if (med.repeat === 'weekly') return days % 7 === 0;
  return true;
}

/** زمان‌بندی‌شده‌های امروز به ترتیب ساعت */
export function todaySchedule() {
  return getMeds()
    .filter((m) => dueToday(m))
    .slice()
    .sort((a, b) => a.time.localeCompare(b.time));
}

/** داروی بعدی که هنوز مصرف نشده */
export function nextDose(now = new Date()) {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const list = todaySchedule().filter((m) => !takenToday(m.id));
  const toMin = (hm) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5));
  const upcoming = list.filter((m) => toMin(m.time) >= nowMin).sort((a, b) => a.time.localeCompare(b.time));
  return upcoming[0] || null;
}

/* ---------- یادآور ---------- */
const ON_KEY = 'reminderOn';
const FIRED_KEY = 'reminderFired';

export function remindersOn() {
  return store.read(ON_KEY, true) !== false;
}
export function setRemindersOn(value) {
  store.write(ON_KEY, !!value);
  emit();
}

export function notificationPermission() {
  if (!('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export async function requestNotificationPermission() {
  if (!('Notification' in window)) return 'unsupported';
  try {
    const result = await Notification.requestPermission();
    emit();
    return result;
  } catch {
    return 'denied';
  }
}

function firedSet() {
  return new Set(store.read(FIRED_KEY, []));
}
function markFired(key) {
  const set = firedSet();
  set.add(key);
  const arr = [...set].slice(-200);
  store.write(FIRED_KEY, arr);
}

/** یک بار بررسی زمان‌ها؛ خروجی: لیست داروهای سررسیده */
export function checkDue(now = new Date()) {
  if (!remindersOn()) return [];
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const stamp = `${hh}:${mm}`;
  const today = isoDate(now);
  const fired = firedSet();
  const due = [];

  for (const med of getMeds()) {
    if (!dueToday(med, now)) continue;
    if (med.time !== stamp) continue;
    if (takenToday(med.id)) continue;
    const key = `${today}|${med.id}|${med.time}`;
    if (fired.has(key)) continue;
    markFired(key);
    due.push(med);
  }
  return due;
}

let timer = null;
/** راه‌اندازی یادآور؛ onDue برای نمایش توست/اعلان */
export function armReminders(onDue) {
  if (timer) return;
  const tick = () => {
    const due = checkDue();
    if (due.length) onDue?.(due);
  };
  timer = setInterval(tick, 15000);
  tick();
}

export function sendNotification(title, body) {
  if (notificationPermission() !== 'granted') return false;
  try {
    new Notification(title, { body, tag: 'cura-med', icon: '/public/images/logo.svg' });
    return true;
  } catch {
    return false;
  }
}

/* ---------- آمار ---------- */
export function adherenceToday() {
  const list = todaySchedule();
  if (!list.length) return { done: 0, total: 0, ratio: 1 };
  const done = list.filter((m) => takenToday(m.id)).length;
  return { done, total: list.length, ratio: done / list.length };
}
