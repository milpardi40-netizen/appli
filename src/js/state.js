/* ============================================================
   وضعیت اپلیکیشن: ناوبری، ذخیرهٔ سبک، رخدادها
   ============================================================ */

import { store } from './utils.js';
import { visits as seedVisits } from './data.js';

const listeners = new Set();

export const state = {
  tab: 'home',
  /* ناوبری درون‌تبی: { name, params } */
  screen: null,
  booking: {
    doctorId: 'd1',
    step: 1,
    type: 'in-person',
    date: null,
    time: null,
  },
  doctorFilter: 'all',
  doctorQuery: '',
  doctorSort: 'all',
  recordsTab: 'all',
  lastAppt: null,
  /* پشتهٔ صفحه‌ها برای بازگشت طبیعی */
  stack: [],
  chatTyping: false,
  currentVisitId: null,
};

/* نوبت‌ها: دادهٔ نمونه + نوبت‌های ذخیره‌شده در مرورگر */
export function getVisits() {
  const saved = store.read('visits', []);
  return [...saved, ...seedVisits];
}

export function addVisit(visit) {
  const saved = store.read('visits', []);
  saved.unshift(visit);
  store.write('visits', saved);
  state.lastAppt = visit;
  emit();
}

export function cancelVisit(id) {
  store.write('cancelled', [...(store.read('cancelled', [])), id]);
  emit();
}

export function isCancelled(id) {
  return store.read('cancelled', []).includes(id);
}

/* داروهای مصرف‌شده امروز */
export function getTakenMeds() {
  return store.read('medsTaken', {});
}
export function toggleMedTaken(id) {
  const map = store.read('medsTaken', {});
  map[id] = !map[id];
  store.write('medsTaken', map);
  emit();
}

/* وضعیت سلامت ثبت‌شده */
export function getMetrics() {
  return store.read('metrics', null);
}
export function saveMetrics(metrics) {
  store.write('metrics', metrics);
  emit();
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export function emit() {
  listeners.forEach((fn) => fn());
}

/* ---------- ناوبری ---------- */
export function setTab(tab) {
  state.tab = tab;
  state.screen = null;
  state.stack = [];
  emit();
}

export function goTab(tab, screen = null) {
  state.tab = tab;
  state.screen = screen || null;
  state.stack = [];
  emit();
}

export function openScreen(name, params = {}) {
  if (state.screen) state.stack.push(state.screen);
  state.screen = { name, params };
  emit();
}

export function closeScreen() {
  state.screen = state.stack.pop() || null;
  emit();
}

export function back() {
  if (state.screen) return closeScreen();
  setTab('home');
}

/* ---------- رزرو ---------- */
export function startBooking(doctorId = 'd1', preset = {}) {
  state.booking = {
    doctorId,
    step: 1,
    type: 'in-person',
    date: null,
    time: null,
    ...preset,
  };
  goTab('booking');
}

export function setBooking(patch) {
  state.booking = { ...state.booking, ...patch };
  emit();
}

export function resetBooking() {
  state.booking = { doctorId: state.booking.doctorId, step: 1, type: 'in-person', date: null, time: null };
}
