/* ============================================================
   صفحهٔ سلامت من — نوبت‌ها، سوابق، داروها
   ============================================================ */

import { icon } from '../icons.js';
import { esc, fa, formatDate } from '../utils.js';
import { appointmentCard, emptyState, sectionHead, ring, notice } from '../components.js';
import { doctors, records, healthMetrics } from '../data.js';
import { state, getVisits, isCancelled, goTab } from '../state.js';
import {
  getMeds, todaySchedule, takenToday, toggleTaken, prettyTime, repeatLabel,
  adherenceToday, nextDose, remindersOn, setRemindersOn, notificationPermission,
  requestNotificationPermission, removeMed,
} from '../meds.js';

const TABS = [
  { id: 'visits', label: 'نوبت‌ها', icon: 'calendar' },
  { id: 'docs', label: 'مدارک', icon: 'file' },
  { id: 'labs', label: 'آزمایش‌ها', icon: 'flask' },
  { id: 'meds', label: 'داروها', icon: 'pill' },
  { id: 'records', label: 'سوابق', icon: 'folder-heart' },
];

export function healthPage() {
  const adherence = adherenceToday();
  return `
    <div class="section__head" style="margin:4px 0 9px">
      <div><h2>سلامت من</h2><small>پرونده، نوبت‌ها و داروها</small></div>
      <button class="icon-btn icon-btn--filled" data-action="goto-records" aria-label="جزئیات پرونده">${icon('file', 17)}</button>
    </div>

    <div class="health-head">
      ${ring(adherence.ratio, '', 42)}
      <div class="health-head__copy">
        <b>پایبندی دارویی امروز</b>
        <small>${fa(adherence.done)} از ${fa(adherence.total)} دوز مصرف شده</small>
      </div>
      <button class="link" data-htab="meds" data-action="switch-tab">داروها ${icon('chevron_left', 12)}</button>
    </div>

    <div class="metrics" style="margin-top:8px">
      ${healthMetrics
        .map(
          (m) => `<div class="metric metric--${m.tone}">
            ${ring(m.progress, '', 46)}
            <span class="metric__value">${esc(m.value)}<small>${esc(m.unit)}</small></span>
            <span class="metric__label">${esc(m.label)}</span>
          </div>`
        )
        .join('')}
    </div>

    <div class="health-tabs" role="tablist" aria-label="بخش‌های پرونده" style="margin-top:12px">
      ${TABS.map(
        (t) => `<button role="tab" data-htab="${t.id}" aria-selected="${(state.healthTab || 'visits') === t.id}">
          ${t.label}</button>`
      ).join('')}
    </div>

    <div style="margin-top:12px">${healthTabBody()}</div>
  `;
}

function healthTabBody() {
  const tab = state.healthTab || 'visits';
  if (tab === 'docs') return docsTab();
  if (tab === 'labs') return labsTab();
  if (tab === 'records') return recordsTab();
  if (tab === 'meds') return medsTab();
  return visitsTab();
}

/* ---------- نوبت‌ها ---------- */
function visitsTab() {
  const visits = getVisits().map((v) => (isCancelled(v.id) ? { ...v, status: 'cancelled' } : v));
  const upcoming = visits.filter((v) => v.status !== 'cancelled');
  const past = visits.filter((v) => v.status === 'cancelled');

  if (!visits.length) {
    return emptyState({
      iconName: 'calendar',
      title: 'هنوز نوبتی ندارید',
      body: 'از فهرست پزشکان یک متخصص انتخاب کنید و نوبت بگیرید.',
      actionLabel: 'رزرو نوبت',
      action: 'goto-doctors',
    });
  }

  return `
    ${sectionHead('نوبت‌های پیش‌رو', `${fa(upcoming.length)} نوبت فعال`)}
    <div class="stack-3">
      ${upcoming.length
        ? upcoming
            .map((v) => {
              const d = doctors.find((x) => x.id === v.doctorId) || doctors[0];
              const live = v.type === 'video'
                ? `<button class="btn btn--soft btn--sm" style="flex:1" data-action="open-video" data-id="${v.id}">${icon('video', 15)} ورود به ویزیت آنلاین</button>`
                : '';
              return appointmentCard(v, d, live);
            })
            .join('')
        : `<div class="empty"><div class="empty__icon">${icon('calendar', 22)}</div><b>نوبت فعالی نیست</b><p>می‌توانید همین حالا نوبت جدید بگیرید.</p><button class="btn btn--sm" data-action="goto-doctors">رزرو نوبت</button></div>`}
    </div>
    ${past.length ? `<div class="section">${sectionHead('لغو‌شده', 'سوابق لغو')}<div class="stack-3">${past
      .map((v) => appointmentCard(v, doctors.find((x) => x.id === v.doctorId) || doctors[0], { compact: true }))
      .join('')}</div></div>` : ''}
  `;
}

/* ---------- مدارک (موکاپ: مدارک پزشکی) ---------- */
function docsTab() {
  const docs = [
    { id: 'dc1', title: 'نسخهٔ دارویی — قلب', meta: 'دکتر محمد رضایی · ۱۴۰۵/۰۸/۱۱', kind: 'نسخه', icon: 'file', tone: 'tone-teal' },
    { id: 'dc2', title: 'گزارش اکوکاردیوگرافی', meta: 'بیمارستان آرمان · ۱۴۰۵/۰۷/۰۳', kind: 'گزارش', icon: 'activity', tone: 'tone-indigo' },
    { id: 'dc3', title: 'برگهٔ بیمهٔ تأمین اجتماعی', meta: 'اعتبار تا ۱۴۰۶/۰۳/۳۱', kind: 'بیمه', icon: 'shield-check', tone: 'tone-aqua' },
    { id: 'dc4', title: 'کارت واکسیناسیون', meta: 'مرکز سلامت سعادت‌آباد', kind: 'کارت', icon: 'clipboard', tone: 'tone-warn' },
  ];
  return `
    ${sectionHead('مدارک پزشکی', `${fa(docs.length)} فایل`)}
    <div class="list">
      ${docs
        .map(
          (d) => `<button class="row" data-action="doc-open" data-id="${d.id}">
            <span class="row__icon ${d.tone}">${icon(d.icon, 17)}</span>
            <span class="row__main"><b>${esc(d.title)}</b><small>${esc(d.meta)}</small></span>
            <span class="row__end badge badge--muted">${d.kind}</span>
          </button>`
        )
        .join('')}
    </div>
    ${notice('در این نسخهٔ نمایشی فایل‌ها فقط فهرست شده‌اند و دانلود واقعی انجام نمی‌شود.', 'info')}`;
}

/* ---------- آزمایش‌ها ---------- */
function labsTab() {
  const labs = records.filter((r) => r.kind === 'lab' || r.kind === 'imaging');
  const others = records.filter((r) => !(r.kind === 'lab' || r.kind === 'imaging'));
  return `
    ${sectionHead('آزمایش‌ها و تصویربرداری', `${fa(labs.length)} نتیجه`)}
    <div class="list">
      ${labs
        .map(
          (r) => `<button class="row" data-record="${r.id}">
            <span class="row__icon ${r.kind === 'lab' ? 'tone-aqua' : 'tone-indigo'}">${icon(r.kind === 'lab' ? 'flask' : 'activity', 17)}</span>
            <span class="row__main"><b>${esc(r.title)}</b><small>${formatDate(r.date.jy, r.date.jm, r.date.jd)} · ${esc(r.doctor)}</small></span>
            <span class="row__end"><span class="badge">طبیعی</span> ${icon('chevron_left', 13)}</span>
          </button>`
        )
        .join('')}
    </div>
    <div class="card card--mint" style="margin-top:10px;display:flex;gap:9px;align-items:center;padding:10px 11px">
      <span class="row__icon" style="background:#fff">${icon('flask', 16)}</span>
      <div style="flex:1;min-width:0">
        <b style="font-size:11px">نمونه‌گیری در منزل</b>
        <p class="tiny muted" style="font-size:9px">بدون مراجعه به آزمایشگاه</p>
      </div>
      <button class="btn btn--sm" data-action="service" data-id="labs">درخواست</button>
    </div>
    ${others.length ? `<div class="section">${sectionHead('سایر سوابق', '')}<div class="list">${others
      .map((r) => `<button class="row" data-record="${r.id}">
        <span class="row__icon tone-teal">${icon('stethoscope', 17)}</span>
        <span class="row__main"><b>${esc(r.title)}</b><small>${formatDate(r.date.jy, r.date.jm, r.date.jd)}</small></span>
        <span class="row__end">${icon('chevron_left', 13)}</span></button>`)
      .join('')}</div></div>` : ''}`;
}

/* ---------- سوابق ---------- */
function recordsTab() {
  const kinds = {
    lab: { label: 'آزمایش', icon: 'flask', tone: 'tone-aqua' },
    visit: { label: 'ویزیت', icon: 'stethoscope', tone: 'tone-teal' },
    imaging: { label: 'تصویربرداری', icon: 'activity', tone: 'tone-indigo' },
  };
  return `
    ${sectionHead('سوابق پزشکی', `${fa(records.length)} مورد`)}
    <div class="list">
      ${records
        .map((r) => {
          const k = kinds[r.kind] || kinds.visit;
          return `<button class="row" data-record="${r.id}">
            <span class="row__icon ${k.tone}">${icon(k.icon, 19)}</span>
            <span class="row__main">
              <b>${esc(r.title)}</b>
              <small>${formatDate(r.date.jy, r.date.jm, r.date.jd)} · ${esc(r.doctor)}</small>
            </span>
            <span class="row__end badge">${k.label} ${icon('chevron_left', 14)}</span>
          </button>`;
        })
        .join('')}
    </div>
    <div class="section">
      <div class="card card--mint" style="display:flex;gap:12px;align-items:center">
        <span class="row__icon" style="background:#fff">${icon('flask', 19)}</span>
        <div style="flex:1">
          <b style="font-size:13px">آزمایش در محل</b>
          <p class="tiny muted">نمونه‌گیری در خانه، بدون مراجعه به آزمایشگاه.</p>
        </div>
        <button class="btn btn--sm" data-action="service" data-id="labs">درخواست</button>
      </div>
    </div>`;
}

/* ---------- داروها ---------- */
function medsTab() {
  const schedule = todaySchedule();
  const next = nextDose();
  const on = remindersOn();
  const permission = notificationPermission();
  const adherence = adherenceToday();

  return `
    ${sectionHead('لوحهٔ دارو', 'برنامهٔ امروز', 'افزودن', 'add-med')}

    ${next
      ? `<div class="reminder">
          <span class="reminder__pulse">${icon('bell', 19)}</span>
          <div class="reminder__copy">
            <b>دوز بعدی: ${esc(next.name)}</b>
            <small>${prettyTime(next.time)} · ${esc(next.dose)} — ${repeatLabel(next.repeat)}</small>
          </div>
          <button class="btn btn--sm" data-action="take-next" data-id="${next.id}">${icon('check', 15)} مصرف شد</button>
        </div>`
      : `<div class="card card--mint" style="display:flex;gap:12px;align-items:center">
          <span class="row__icon" style="background:#fff;color:var(--ok)">${icon('check-circle', 19)}</span>
          <div style="flex:1"><b style="font-size:12px">همهٔ دوزهای امروز انجام شد</b>
          <p class="tiny muted">${fa(adherence.done)} از ${fa(adherence.total)} دوز</p></div>
        </div>`}

    <div class="card card--flat" style="margin-top:10px;display:grid;gap:10px">
      <div class="inline" style="justify-content:space-between">
        <b style="font-size:12px">یادآور مرورگر</b>
        <button class="chip-toggle" data-action="toggle-reminders" aria-pressed="${on}">
          ${icon(on ? 'bell' : 'bell', 13)} ${on ? 'فعال' : 'خاموش'}
        </button>
      </div>
      <p class="tiny muted" style="line-height:1.8">
        ${permission === 'granted'
          ? 'اعلان مرورگر مجاز است؛ در زمان هر دوز یک اعلان دریافت می‌کنید. یادآور فقط تا زمانی که این صفحه باز است کار می‌کند.'
          : permission === 'denied'
            ? 'اعلان مرورگر مسدود شده است. برای فعال‌سازی، از تنظیمات مرورگر اجازهٔ اعلان را بدهید؛ تا آن زمان یادآور به‌صورت پیام درون‌برنامه‌ای نمایش داده می‌شود.'
            : permission === 'unsupported'
              ? 'مرورگر شما اعلان را پشتیبانی نمی‌کند؛ یادآور به‌صورت پیام درون‌برنامه‌ای نمایش داده می‌شود.'
              : 'برای دریافت اعلان در زمان مصرف دارو، اجازهٔ اعلان را فعال کنید.'}
      </p>
      ${permission === 'default' ? `<button class="btn btn--soft btn--sm" data-action="enable-notifications">${icon('bell', 15)} فعال‌سازی اعلان</button>` : ''}
      <button class="btn btn--ghost btn--sm" data-action="test-reminder">${icon('sparkle', 15)} آزمایش یادآور</button>
    </div>

    <div class="stack-3" style="margin-top:12px">
      ${schedule.length
        ? schedule.map(medCard).join('')
        : emptyState({
            iconName: 'pill',
            title: 'دارویی ثبت نشده',
            body: 'داروهای خود را اضافه کنید تا برنامهٔ مصرف و یادآور ساخته شود.',
            actionLabel: 'افزودن دارو',
            action: 'add-med',
          })}
    </div>

    ${notice('یادآور دارو ابزار کمکی است و جایگزین دستور پزشک نیست. دوز یا زمان مصرف را بدون مشورت تغییر ندهید.', 'info')}
  `;
}

function medCard(m) {
  const isTaken = takenToday(m.id);
  return `<article class="med-card ${isTaken ? 'med-card--taken' : ''}">
    <div class="med-card__top">
      <span class="med-card__icon">${icon(isTaken ? 'check-circle' : 'pill', 19)}</span>
      <div class="med-card__title">
        <b>${esc(m.name)}</b>
        <small>${esc(m.dose)} · ${repeatLabel(m.repeat)}</small>
      </div>
      <span class="med-card__time">${prettyTime(m.time)}</span>
    </div>
    <div class="med-card__foot">
      <span>${icon('info', 13)} ${esc(m.instruction)}</span>
      <button class="link" data-med-toggle="${m.id}">${isTaken ? 'مصرف شد ✓' : 'علامت‌گذاری مصرف'}</button>
    </div>
    ${m.remaining <= 7 ? `<span class="badge badge--warn">${icon('alert', 12)} ${fa(m.remaining)} عدد باقی مانده — تمدید نسخه</span>` : ''}
    <div class="inline" style="justify-content:space-between">
      <span class="tiny muted">${m.duration ? `دورهٔ ${esc(m.duration)}` : ''}</span>
      <button class="link tiny" data-med-delete="${m.id}" style="color:var(--ink-400)">${icon('file', 12)} حذف دارو</button>
    </div>
  </article>`;
}

/* ---------- جزئیات نوبت ---------- */
export function visitDetailPage({ id }) {
  const visit = getVisits().find((v) => v.id === id);
  if (!visit) return emptyState({ iconName: 'alert', title: 'نوبت پیدا نشد', body: 'این نوبت حذف شده یا وجود ندارد.', actionLabel: 'بازگشت', action: 'back' });
  const doctor = doctors.find((d) => d.id === visit.doctorId) || doctors[0];
  const cancelled = isCancelled(visit.id);
  const steps = [
    { label: 'ثبت درخواست', done: true, time: 'امروز' },
    { label: 'پرداخت', done: true, time: 'انجام شد' },
    { label: 'تأیید پزشک', done: visit.status === 'confirmed', current: visit.status !== 'confirmed', time: visit.status === 'confirmed' ? 'تأیید شد' : 'در انتظار' },
    { label: 'ویزیت', done: false, time: formatDate(visit.date.jy, visit.date.jm, visit.date.jd) },
  ];

  return `
    <div style="margin-top:14px">
      <div class="card" style="display:flex;gap:12px;align-items:center">
        <img src="${doctor.image}" alt="" style="width:60px;height:60px;border-radius:12px;object-fit:cover;object-position:center 20%">
        <div style="flex:1;min-width:0">
          <b style="font-size:14px;display:block">${esc(doctor.name)}</b>
          <small class="tiny muted">${esc(doctor.title)}</small>
          <div style="margin-top:6px"><span class="badge ${cancelled ? 'badge--danger' : visit.status === 'confirmed' ? '' : 'badge--warn'}">
            <span class="dot"></span>${cancelled ? 'لغو‌شده' : visit.status === 'confirmed' ? 'تأییدشده' : 'در انتظار تأیید'}
          </span></div>
        </div>
      </div>

      <div class="card" style="margin-top:10px">
        <div class="summary">
          <div class="summary__row"><span>${icon('calendar', 15)} تاریخ</span><b>${formatDate(visit.date.jy, visit.date.jm, visit.date.jd)}</b></div>
          <div class="summary__row"><span>${icon('clock', 15)} ساعت</span><b>${esc(visit.time)}</b></div>
          <div class="summary__row"><span>${icon('video', 15)} نوع</span><b>${visit.type === 'video' ? 'ویدیویی' : visit.type === 'follow' ? 'پیگیری' : 'حضوری'}</b></div>
          <div class="summary__row"><span>${icon('map-pin', 15)} محل</span><b style="max-width:60%;text-align:left">${esc(doctor.room)}</b></div>
          <div class="summary__row"><span>${icon('file', 15)} کد پیگیری</span><b>${fa(visit.code || '—')}</b></div>
        </div>
      </div>

      <div class="card" style="margin-top:10px">
        <h3 style="font-size:13px;font-weight:800;margin-bottom:12px">وضعیت نوبت</h3>
        <div class="timeline">
          ${steps
            .map(
              (s) => `<div class="timeline__item ${s.done ? 'is-done' : s.current ? 'is-current' : ''}">
                <b>${s.label}</b><small>${s.time}</small>
              </div>`
            )
            .join('')}
        </div>
      </div>

      ${visit.note ? `<div class="card card--flat" style="margin-top:10px"><b style="font-size:12px">توضیح شما</b><p class="tiny muted" style="margin-top:4px">${esc(visit.note)}</p></div>` : ''}

      ${cancelled ? '' : `<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
        ${visit.type === 'video' ? `<button class="btn btn--soft" style="flex:1" data-action="open-video" data-id="${visit.id}">${icon('video', 16)} اتاق ویزیت</button>` : ''}
        <button class="btn btn--soft" style="flex:1" data-action="open-chat" data-id="${visit.id}">${icon('message', 16)} گفت‌وگو</button>
        <button class="btn btn--ghost" style="flex:.8" data-appt-action="reschedule" data-id="${visit.id}">${icon('calendar', 16)} تغییر زمان</button>
        <button class="btn btn--danger" style="flex:.8" data-action="cancel-visit" data-id="${visit.id}">${icon('alert', 16)} لغو</button>
      </div>`}
    </div>
  `;
}

/* ---------- تأیید رزرو ---------- */
export function successPage({ id }) {
  const visit = getVisits().find((v) => v.id === id);
  const doctor = visit ? doctors.find((d) => d.id === visit.doctorId) || doctors[0] : doctors[0];
  return `
    <div style="padding-top:8px;text-align:center">
      <div class="profile-hero" style="gap:10px">
        <div style="width:72px;height:72px;border-radius:50%;background:var(--ok-soft);color:var(--ok);display:grid;place-items:center">
          ${icon('check-circle', 40)}
        </div>
        <b style="font-size:18px">نوبت شما ثبت شد</b>
        <small>پیامک تأیید به شمارهٔ شما ارسال می‌شود (نمایشی).</small>
        ${visit ? `<div class="profile-stats">
          <div><b>${fa(visit.date.jd)}</b><small>روز</small></div>
          <div><b>${esc(visit.time)}</b><small>ساعت</small></div>
          <div><b>${fa(visit.code)}</b><small>کد پیگیری</small></div>
        </div>` : ''}
      </div>
      ${visit ? `<div class="card" style="margin-top:12px;text-align:right;display:flex;gap:12px;align-items:center">
        <img src="${doctor.image}" alt="" style="width:52px;height:52px;border-radius:11px;object-fit:cover;object-position:center 20%">
        <div style="flex:1"><b style="font-size:13px;display:block">${esc(doctor.name)}</b>
        <small class="tiny muted">${esc(doctor.room)}</small></div>
      </div>` : ''}
      <div class="stack" style="margin-top:14px">
        ${visit?.type === 'video' ? `<button class="btn btn--block" data-action="open-video" data-id="${visit.id}">${icon('video', 17)} ورود به اتاق ویزیت</button>` : ''}
        <button class="btn ${visit?.type === 'video' ? 'btn--ghost' : ''} btn--block" data-action="goto-appointments">${icon('calendar', 17)} مشاهدهٔ نوبت‌های من</button>
        <button class="btn btn--ghost btn--block" data-action="goto-home">بازگشت به خانه</button>
      </div>
    </div>`;
}

/* ---------- جزئیات گزارش ---------- */
export function recordDetailPage({ id }) {
  const r = records.find((x) => x.id === id);
  if (!r) return emptyState({ iconName: 'alert', title: 'گزارش پیدا نشد', body: 'این گزارش در دسترس نیست.', actionLabel: 'بازگشت', action: 'back' });
  return `
    <div style="margin-top:14px">
      <div class="card">
        <div class="inline" style="justify-content:space-between">
          <span class="badge badge--teal">${icon('flask', 12)} ${r.kind === 'lab' ? 'آزمایش' : r.kind === 'imaging' ? 'تصویربرداری' : 'ویزیت'}</span>
          <span class="tiny muted">${formatDate(r.date.jy, r.date.jm, r.date.jd)}</span>
        </div>
        <h2 style="font-size:16px;font-weight:800;margin-top:10px">${esc(r.title)}</h2>
        <p class="tiny muted" style="margin-top:2px">${esc(r.doctor)}</p>
        <hr class="divider">
        <b style="font-size:12px">خلاصهٔ نتیجه</b>
        <p class="tiny" style="margin-top:6px;line-height:1.9;color:var(--ink-700)">${esc(r.summary)}</p>
      </div>
      <div class="card card--flat" style="margin-top:10px">
        <div class="summary">
          <div class="summary__row"><span>وضعیت</span><span class="badge">در محدودهٔ طبیعی</span></div>
          <div class="summary__row"><span>تأیید پزشک</span><b>${esc(r.doctor)}</b></div>
        </div>
      </div>
      ${notice('این گزارش نمونه است؛ برای تفسیر نتیجه حتماً با پزشک معالج خود مشورت کنید.')}
      <button class="btn btn--ghost btn--block" style="margin-top:12px" data-action="back">${icon('arrow_right', 16)} بازگشت به سوابق</button>
    </div>`;
}
