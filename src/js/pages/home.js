/* ============================================================
   صفحهٔ منزل — طراحی اختصاصی برای قاب گلکسی
   ============================================================ */

import { icon } from '../icons.js';
import { esc, fa, faNum, formatDate, relativeDay, todayJalali } from '../utils.js';
import { sectionHead, emptyState, ring } from '../components.js';
import { doctors, healthMetrics } from '../data.js';
import { getVisits, isCancelled } from '../state.js';
import { nextDose, prettyTime, adherenceToday } from '../meds.js';

const QUICK = [
  { id: 'doctors', label: 'پزشکان', icon: 'stethoscope', tone: 'tone-teal' },
  { id: 'booking', label: 'نوبت‌دهی', icon: 'calendar', tone: 'tone-aqua' },
  { id: 'medicines', label: 'داروها', icon: 'pill', tone: 'tone-warn' },
  { id: 'services', label: 'بیشتر', icon: 'grid', tone: 'tone-indigo' },
];

export function homePage() {
  const today = todayJalali();
  const visits = getVisits().filter((v) => v.status !== 'cancelled' && !isCancelled(v.id));
  const next = visits
    .slice()
    .sort((a, b) => a.date.jy - b.date.jy || a.date.jm - b.date.jm || a.date.jd - b.date.jd)[0];
  const adh = adherenceToday();

  return `
    ${hero(today)}
    ${quickGrid()}
    ${reminderCard()}

    <section class="section">
      ${sectionHead('نوبت پیش‌رو', 'نزدیک‌ترین ویزیت شما', 'همه', 'goto-appointments')}
      ${next ? upcomingCard(next) : emptyState({
        iconName: 'calendar',
        title: 'نوبتی ثبت نشده',
        body: 'پزشک موردنظرتان را انتخاب کنید و در چند ثانیه نوبت بگیرید.',
        actionLabel: 'رزرو نوبت',
        action: 'goto-doctors',
      })}
    </section>

    <section class="section">
      <div class="health-head">
        ${ring(adh.ratio, '', 42)}
        <div class="health-head__copy">
          <b>وضعیت امروز شما</b>
          <small>${adh.total ? `${fa(adh.done)} از ${fa(adh.total)} دوز دارو مصرف شده` : 'دارویی برای امروز ثبت نشده'}</small>
        </div>
        <button class="link" data-action="switch-tab" data-htab="meds">داروها ${icon('chevron_left', 12)}</button>
      </div>
      <div class="metrics" style="margin-top:8px">
        ${healthMetrics.map(metricTile).join('')}
      </div>
    </section>

    <section class="section">
      ${sectionHead('پزشکان پیشنهادی', 'نوبت آزاد امروز', 'همه', 'goto-doctors')}
      <div class="doc-card-rail">
        ${doctors.slice(0, 4).map(docTile).join('')}
      </div>
    </section>

    ${sosBar()}
    <div style="height:6px"></div>
  `;
}

/* ---------- ۱) هدر سلامتی ---------- */
function hero(today) {
  return `<section class="hero">
    <img class="hero__art" src="/public/images/hero-care.jpg" alt="">
    <div class="hero__top"><span class="hero__dot"></span> ${formatDate(today.jy, today.jm, today.jd)}</div>
    <h2>امروز حالتون چطوره؟</h2>
    <p>سلامتی در دستان شماست — نوبت، پرونده و داروها، یک‌جا.</p>
    <div class="hero__cta">
      <button class="btn" data-action="goto-doctors">${icon('calendar', 14)} رزرو نوبت</button>
      <button class="btn btn--ghost" data-action="open-chat">${icon('message', 14)} مشاوره</button>
    </div>
    <div class="hero__stats">
      <div class="hero__stat"><b>${fa(6)}</b><small>پزشک متخصص</small></div>
      <div class="hero__stat"><b>${fa(24)}</b><small>ساعت پشتیبانی</small></div>
      <div class="hero__stat"><b>${faNum(1.2)}<small style="display:inline;font-size:8.5px"> م</small></b><small>بیمار</small></div>
    </div>
  </section>`;
}

/* ---------- ۲) دسترسی سریع ---------- */
function quickGrid() {
  return `<section class="quick-grid" style="margin-top:10px;display:grid;grid-template-columns:repeat(4,1fr);gap:7px">
    ${QUICK.map(
      (q) => `<button class="quick-tile" data-action="quick" data-target="${q.id}">
        <span class="quick-tile__icon ${q.tone}">${icon(q.icon, 17)}</span>${q.label}
      </button>`
    ).join('')}
  </section>`;
}

/* ---------- یادآور دارو ---------- */
function reminderCard() {
  const next = nextDose();
  if (!next) {
    const adh = adherenceToday();
    if (!adh.total || adh.done < adh.total) return '';
    return `<div class="card card--mint" style="margin-top:10px;display:flex;gap:9px;align-items:center;padding:10px 11px">
      <span class="row__icon" style="background:#fff;color:var(--ok)">${icon('check-circle', 16)}</span>
      <div style="flex:1;min-width:0"><b style="font-size:11px">داروهای امروز کامل مصرف شد</b>
      <p class="tiny muted" style="font-size:9px">${fa(adh.done)} از ${fa(adh.total)} دوز</p></div>
    </div>`;
  }
  return `<div class="reminder" style="margin-top:10px">
    <span class="reminder__pulse">${icon('bell', 16)}</span>
    <div class="reminder__copy">
      <b>${esc(next.name)}</b>
      <small>${prettyTime(next.time)} · ${esc(next.dose)}</small>
    </div>
    <button class="btn btn--sm" data-action="take-next" data-id="${next.id}">${icon('check', 12)} مصرف</button>
  </div>`;
}

/* ---------- ۳) نوبت پیش‌رو ---------- */
function upcomingCard(visit) {
  const doctor = doctors.find((d) => d.id === visit.doctorId) || doctors[0];
  const typeLabel = visit.type === 'video' ? 'ویدیویی' : visit.type === 'follow' ? 'پیگیری' : 'حضوری';
  return `<article class="appt-card">
    <div class="appt-card__top">
      <span class="badge"><span class="dot"></span>${visit.status === 'confirmed' ? 'تأییدشده' : 'در انتظار'}</span>
      <span class="tiny muted" style="font-size:9px">${icon('clock', 11)} ${fa(30)} دقیقه · ${typeLabel}</span>
    </div>
    <div class="appt-card__body">
      <img class="appt-card__photo" src="${doctor.image}" alt="">
      <div class="appt-card__info">
        <b>${esc(doctor.name)}</b>
        <small>${esc(doctor.title)}</small>
        <small class="muted">${esc(doctor.room)}</small>
      </div>
    </div>
    <div class="appt-card__when">
      <div><span>تاریخ</span><b>${relativeDay(visit.date.jy, visit.date.jm, visit.date.jd)}</b></div>
      <i></i>
      <div><span>ساعت</span><b>${esc(visit.time)}</b></div>
      <i></i>
      <div><span>کد</span><b>${fa(visit.code || '—')}</b></div>
    </div>
    <div class="appt-card__actions">
      ${visit.type === 'video' ? `<button class="btn" style="flex:1" data-action="open-video" data-id="${visit.id}">${icon('video', 13)} ورود به ویزیت</button>` : ''}
      <button class="btn btn--soft" style="flex:1" data-appt-action="detail" data-id="${visit.id}">${icon('file', 13)} جزئیات</button>
      <button class="btn btn--ghost" style="flex:.8" data-appt-action="reschedule" data-id="${visit.id}">${icon('calendar', 13)}</button>
    </div>
  </article>`;
}

/* ---------- ۴) کاشی سلامت ---------- */
function metricTile(m) {
  return `<div class="metric metric--${m.tone}">
    ${ring(m.progress, '', 46)}
    <span class="metric__value">${esc(m.value)}<small>${esc(m.unit)}</small></span>
    <span class="metric__label">${esc(m.label)}</span>
  </div>`;
}

/* ---------- ۵) کارت پزشک ریلی ---------- */
function docTile(d) {
  return `<article class="doc-tile">
    <div class="doc-tile__photo">
      <img src="${d.image}" alt="${esc(d.name)}" loading="lazy">
      <span class="doc-tile__chip">★ ${fa(d.rating)}</span>
      <span class="doc-tile__live"><span class="dot"></span>${esc(d.next)} ${esc(d.nextTime)}</span>
    </div>
    <div class="doc-tile__body">
      <p class="doc-tile__name">${esc(d.name)}</p>
      <p class="doc-tile__spec">${esc(d.title)}</p>
      <div class="doc-tile__foot">
        <span class="doc-tile__price">${faNum(d.fee / 1000)}<small> هزار ت</small></span>
        <button class="doc-tile__btn" data-book="${d.id}">رزرو ${icon('chevron_left', 10)}</button>
      </div>
    </div>
  </article>`;
}

/* ---------- ۶) نوار اورژانس ---------- */
function sosBar() {
  return `<div class="sos-bar" style="margin-top:14px">
    <span class="sos-bar__icon">${icon('ambulance', 17)}</span>
    <div class="sos-bar__copy">
      <b>شرایط اورژانسی؟</b>
      <small>اورژانس ۱۱۵ — شبانه‌روزی</small>
    </div>
    <a class="btn btn--sm" href="tel:115">${icon('phone', 12)} ۱۱۵</a>
  </div>`;
}
