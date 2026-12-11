/* ============================================================
   کامپوننت‌های مشترک
   ============================================================ */

import { icon } from './icons.js';
import { esc, fa, faNum, formatDate, relativeDay, todayJalali, monthName, monthLength, dateKey, toGregorian } from './utils.js';

/* ---------- نوار بالای صفحهٔ منزل ---------- */
export function homeAppbar(user, unread, theme = 'light') {
  return `<header class="appbar" id="appbar">
    <img class="appbar__avatar" src="${user.avatar}" alt="">
    <div class="appbar__hello">
      <small>سلام، ${esc(user.firstName)} جان 👋</small>
      <b>امروز حالتون چطوره؟</b>
    </div>
    <div class="appbar__actions">
      <button class="icon-btn" data-action="cycle-theme" aria-label="تغییر تم" title="تغییر تم روشن/تاریک">${icon(theme === 'dark' ? 'moon' : 'sun', 20)}</button>
      <button class="icon-btn" data-action="notifications" aria-label="اعلان‌ها" id="notifBtn">
        ${icon('bell', 21)}
        ${unread ? '<span class="icon-btn__dot"></span>' : ''}
      </button>
    </div>
  </header>`;
}

/* ---------- نوار صفحهٔ داخلی ---------- */
export function pagebar({ title, sub = '', onBack = 'back', actions = [] }) {
  return `<header class="pagebar" id="appbar">
    <button class="icon-btn" data-action="${onBack}" aria-label="بازگشت">${icon('arrow_right', 21)}</button>
    <div style="flex:1;min-width:0">
      <h1 style="margin:0;font-size:17px;font-weight:800">${esc(title)}</h1>
      ${sub ? `<span class="pagebar__sub">${esc(sub)}</span>` : ''}
    </div>
    ${actions.map((a) => `<button class="icon-btn" data-action="${a.action}" aria-label="${esc(a.label)}">${icon(a.icon, 20)}</button>`).join('')}
  </header>`;
}

export function titlebar(title, sub = '') {
  return `<div class="section__head" style="margin:6px 0 0">
    <div><h2 style="font-size:19px">${esc(title)}</h2>${sub ? `<small>${esc(sub)}</small>` : ''}</div>
  </div>`;
}

/* ---------- حلقهٔ پیشرفت ---------- */
export function ring(progress, label = '', size = 56) {
  const r = (size - 7) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.min(1, Math.max(0, progress)));
  return `<div class="ring" style="width:${size}px;height:${size}px">
    <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true">
      <circle class="track" cx="${size / 2}" cy="${size / 2}" r="${r}"/>
      <circle class="value" cx="${size / 2}" cy="${size / 2}" r="${r}"
        stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"/>
    </svg>
    ${label ? `<span class="ring__label">${label}</span>` : ''}
  </div>`;
}

/* ---------- تب‌بار ---------- */
export const TABS = [
  { id: 'home', label: 'خانه', icon: 'home' },
  { id: 'services', label: 'خدمات', icon: 'grid' },
  { id: 'health', label: 'سلامت من', icon: 'heart-pulse' },
  { id: 'profile', label: 'پروفایل', icon: 'user' },
];

export function tabbar(active) {
  return TABS.map(
    (t) => `<button data-tab="${t.id}" class="${active === t.id ? 'is-active' : ''}"
      aria-current="${active === t.id ? 'page' : 'false'}" aria-label="${t.label}">
      ${icon(t.icon, 21)}<span>${t.label}</span>
    </button>`
  ).join('');
}

/* ---------- کارت پزشک ---------- */
export function doctorCard(doctor) {
  return `<article class="doc-card">
    <div class="doc-card__top">
      <div class="doc-card__body">
        <p class="doc-card__name">${esc(doctor.name)}</p>
        <p class="doc-card__spec">${esc(doctor.title)}</p>
        <p class="doc-card__spec muted">${esc(doctor.specialty)}</p>
        <div class="doc-card__meta">
          <span class="star">★ ${fa(doctor.rating)}</span>
          <span class="muted">(${fa(doctor.reviews)})</span>
          <span class="muted">·</span>
          <span class="muted">${fa(doctor.experience)} سال</span>
        </div>
      </div>
      <div class="doc-card__photo"><img src="${doctor.image}" alt="${esc(doctor.name)}" loading="lazy"></div>
    </div>
    <div class="doc-card__foot">
      <span class="doc-card__slot">${icon('calendar-check', 13)} نوبت آزاد: <b style="font-weight:800">${fa(doctor.free ?? 5)}</b></span>
      <span class="doc-card__fee">${faNum(doctor.fee)} <small>تومان</small></span>
    </div>
    <button class="btn btn--block btn--sm" data-book="${doctor.id}">
      ${icon('calendar', 14)} رزرو نوبت
    </button>
  </article>`;
}

/* ---------- کارت نوبت ---------- */
export function appointmentCard(visit, doctor, options = {}) {
  const compact = options === true || options.compact === true;
  const extra = typeof options === 'string' ? options : '';
  const statusMap = {
    confirmed: { cls: '', label: 'تأییدشده' },
    pending: { cls: 'badge--warn', label: 'در انتظار تأیید' },
    done: { cls: 'badge--muted', label: 'انجام‌شده' },
    cancelled: { cls: 'badge--danger', label: 'لغوشده' },
  };
  const st = statusMap[visit.status] || statusMap.pending;
  const typeLabel = { 'in-person': 'حضوری', video: 'ویدیویی', follow: 'پیگیری' }[visit.type] || 'حضوری';
  return `<article class="appt-card">
    <div class="appt-card__top">
      <span class="badge ${st.cls}"><span class="dot"></span>${st.label}</span>
      <span class="tiny muted">${esc(typeLabel)} · کد ${fa(visit.code || '')}</span>
    </div>
    <div class="appt-card__body">
      <img class="appt-card__photo" src="${doctor.image}" alt="">
      <div class="appt-card__info">
        <b>${esc(doctor.name)}</b>
        <small>${esc(doctor.title)}</small>
        <small class="muted">${esc(doctor.room || '')}</small>
      </div>
    </div>
    <div class="appt-card__when">
      <div><span>تاریخ</span><b>${formatDate(visit.date.jy, visit.date.jm, visit.date.jd)}</b></div>
      <i></i>
      <div><span>ساعت</span><b>${esc(visit.time)}</b></div>
      <i></i>
      <div><span>مانده</span><b>${relativeDay(visit.date.jy, visit.date.jm, visit.date.jd)}</b></div>
    </div>
    ${compact ? '' : `<div class="appt-card__actions">
      ${extra}
      <button class="btn btn--soft btn--sm" style="flex:1" data-appt-action="reschedule" data-id="${visit.id}">${icon('calendar', 15)} تغییر زمان</button>
      <button class="btn btn--ghost btn--sm" style="flex:1" data-appt-action="detail" data-id="${visit.id}">${icon('file', 15)} جزئیات</button>
    </div>`}
  </article>`;
}

/* ---------- تقویم جلالی ---------- */
export function calendar({ jy, jm, selected, minDate }) {
  const today = todayJalali();
  const len = monthLength(jy, jm);
  const first = toGregorian(jy, jm, 1);
  // ستون اول تقویم ایرانی «شنبه» است؛ getUTCDay شنبه = 6 پس +1 می‌کنیم
  const firstOffset = (new Date(Date.UTC(first.gy, first.gm - 1, first.gd)).getUTCDay() + 1) % 7;

  const dows = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
  const cells = [];
  for (let i = 0; i < firstOffset; i++) cells.push('<span></span>');

  for (let d = 1; d <= len; d++) {
    const key = dateKey(jy, jm, d);
    const isPast = minDate ? compareDate({ jy, jm, jd: d }, minDate) < 0 : false;
    const isToday = today.jy === jy && today.jm === jm && today.jd === d;
    const isSel = selected === key;
    cells.push(`<button class="calendar__day ${isToday ? 'is-today' : ''}"
      data-cal-day="${d}" aria-selected="${isSel}" ${isPast ? 'disabled' : ''}
      aria-label="${formatDate(jy, jm, d)}">${fa(d)}${isToday ? '<span class="dot"></span>' : ''}</button>`);
  }

  return `<div class="calendar">
    <div class="calendar__head">
      <button class="icon-btn" data-cal-nav="-1" aria-label="ماه قبل">${icon('chevron_right', 20)}</button>
      <span class="calendar__month">${fa(jy)} ${monthName(jm)}</span>
      <button class="icon-btn" data-cal-nav="1" aria-label="ماه بعد">${icon('chevron_left', 20)}</button>
    </div>
    <div class="calendar__grid">
      ${dows.map((d) => `<span class="calendar__dow">${d}</span>`).join('')}
      ${cells.join('')}
    </div>
  </div>`;
}

export function compareDate(a, b) {
  if (a.jy !== b.jy) return a.jy - b.jy;
  if (a.jm !== b.jm) return a.jm - b.jm;
  return a.jd - b.jd;
}

/* ---------- استپر ---------- */
export function stepper(steps, current) {
  return `<div class="stepper" role="list">
    ${steps.map((s, i) => {
      const n = i + 1;
      const cls = n < current ? 'is-done' : n === current ? 'is-current' : '';
      return `<div class="stepper__item ${cls}" role="listitem">
        <span class="stepper__dot">${n < current ? icon('check', 14) : fa(n)}</span>
        <span>${s}</span>
      </div>`;
    }).join('')}
  </div>`;
}

/* ---------- بخش ---------- */
export function sectionHead(title, sub, actionLabel, action) {
  return `<div class="section__head">
    <div><h2>${esc(title)}</h2>${sub ? `<small>${esc(sub)}</small>` : ''}</div>
    ${actionLabel ? `<button class="link" data-action="${action}">${esc(actionLabel)} ${icon('chevron_left', 15)}</button>` : ''}
  </div>`;
}

export function emptyState({ iconName = 'info', title, body, actionLabel, action }) {
  return `<div class="empty">
    <div class="empty__icon">${icon(iconName, 24)}</div>
    <b>${esc(title)}</b>
    <p>${esc(body)}</p>
    ${actionLabel ? `<button class="btn btn--sm" data-action="${action}">${esc(actionLabel)}</button>` : ''}
  </div>`;
}

export function notice(text, tone = 'warn') {
  return `<div class="notice ${tone === 'info' ? 'notice--info' : ''}">
    ${icon(tone === 'info' ? 'info' : 'alert', 16)}
    <span>${text}</span>
  </div>`;
}
