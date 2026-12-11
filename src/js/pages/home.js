/* ============================================================
   صفحهٔ منزل
   ============================================================ */

import { icon } from '../icons.js';
import { esc, fa, faNum, formatDate, relativeDay, todayJalali } from '../utils.js';
import { doctorCard, sectionHead, emptyState, ring } from '../components.js';
import { doctors, healthMetrics, services } from '../data.js';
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
  const featured = doctors[0];

  return `
    <div class="greet-card">
      <div class="greet-card__copy">
        <h2>سلامتی در دستان شماست</h2>
        <p>نوبت بعدی‌تان را مدیریت کنید، نتیجهٔ آزمایش ببینید و داروهایتان را به‌موقع مصرف کنید.</p>
        <div class="inline" style="margin-top:10px">
          <span class="badge badge--teal">${icon('calendar', 12)} ${formatDate(today.jy, today.jm, today.jd)}</span>
        </div>
      </div>
      <img class="greet-card__art" src="/public/images/hero-care.jpg" alt="">
    </div>

    <section class="section" style="margin-top:16px">
      <div class="quick-grid">
        ${QUICK.map(
          (q) => `<button class="quick-tile" data-action="quick" data-target="${q.id}">
            <span class="quick-tile__icon ${q.tone}">${icon(q.icon, 20)}</span>${q.label}
          </button>`
        ).join('')}
      </div>
    </section>

    ${reminderCard()}

    <section class="section">
      ${sectionHead('نوبت پیش‌رو', 'برنامهٔ نزدیک‌ترین ویزیت شما', 'همهٔ نوبت‌ها', 'goto-appointments')}
      ${next ? upcomingCard(next) : emptyState({
        iconName: 'calendar',
        title: 'نوبتی ثبت نشده',
        body: 'برای شروع، پزشک موردنظرتان را انتخاب کنید و در چند ثانیه نوبت بگیرید.',
        actionLabel: 'رزرو نوبت',
        action: 'goto-doctors',
      })}
    </section>

    <section class="section">
      ${sectionHead('وضعیت سلامت شما', 'آخرین اندازه‌گیری‌های ثبت‌شده', 'ثبت جدید', 'goto-health')}
      <div class="metrics">
        ${healthMetrics
          .map(
            (m) => `<div class="metric metric--${m.tone}">
              ${ring(m.progress, '', 52)}
              <span class="metric__value">${esc(m.value)}<small>${esc(m.unit)}</small></span>
              <span class="metric__label">${esc(m.label)}</span>
            </div>`
          )
          .join('')}
      </div>
      <p class="tiny muted" style="margin-top:8px">این اعداد را خودتان ثبت می‌کنید و جایگزین تشخیص پزشک نیست.</p>
    </section>

    <section class="section">
      ${sectionHead('پزشکان پیشنهادی', 'متخصصان با نوبت آزاد امروز', 'همهٔ پزشکان', 'goto-doctors')}
      <div class="stack-3">${doctorCard(featured)}</div>
    </section>

    <section class="section">
      ${sectionHead('خدمات کورا‌هلث', 'مراقبت کامل، یک‌جا', 'همهٔ خدمات', 'goto-services')}
      <div class="quick-grid">
        ${services
          .slice(0, 4)
          .map(
            (s) => `<button class="quick-tile" data-action="service" data-id="${s.id}">
              <span class="quick-tile__icon tone-${s.tone === 'danger' ? 'danger' : s.tone === 'warn' ? 'warn' : s.tone === 'indigo' ? 'indigo' : s.tone === 'aqua' ? 'aqua' : 'teal'}">${icon(s.icon, 20)}</span>
              ${esc(s.label)}
            </button>`
          )
          .join('')}
      </div>
    </section>

    <section class="section">
      <div class="card card--mint" style="display:flex;gap:12px;align-items:center">
        <span class="row__icon" style="background:#fff;color:var(--danger)">${icon('ambulance', 20)}</span>
        <div style="flex:1">
          <b style="font-size:13px">شرایط اورژانسی دارید؟</b>
          <p class="tiny muted" style="margin-top:2px">در فوریت‌های پزشکی با اورژانس ۱۱۵ تماس بگیرید.</p>
        </div>
        <a class="btn btn--sm" href="tel:115">${icon('phone', 15)} ۱۱۵</a>
      </div>
    </section>
    <div style="height:8px"></div>
  `;
}

function reminderCard() {
  const next = nextDose();
  const adh = adherenceToday();
  if (!next) {
    if (!adh.total) return '';
    return `<section class="section" style="margin-top:14px">
      <div class="card card--mint" style="display:flex;gap:12px;align-items:center">
        <span class="row__icon" style="background:#fff;color:var(--ok)">${icon('check-circle', 19)}</span>
        <div style="flex:1"><b style="font-size:12px">داروهای امروز کامل مصرف شد</b>
        <p class="tiny muted">${fa(adh.done)} از ${fa(adh.total)} دوز</p></div>
      </div>
    </section>`;
  }
  return `<section class="section" style="margin-top:14px">
    <div class="reminder">
      <span class="reminder__pulse">${icon('bell', 19)}</span>
      <div class="reminder__copy">
        <b>یادآور دارو: ${esc(next.name)}</b>
        <small>${prettyTime(next.time)} · ${esc(next.dose)}</small>
      </div>
      <button class="btn btn--sm" data-action="take-next" data-id="${next.id}">${icon('check', 15)} مصرف</button>
    </div>
  </section>`;
}

function upcomingCard(visit) {
  const doctor = doctors.find((d) => d.id === visit.doctorId) || doctors[0];
  return `<article class="appt-card">
    <div class="appt-card__top">
      <span class="badge"><span class="dot"></span>${visit.status === 'confirmed' ? 'تأییدشده' : 'در انتظار تأیید'}</span>
      <span class="tiny muted">${icon('clock', 12)} ${faNum(30)} دقیقه</span>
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
      <div><span>نوع</span><b>${visit.type === 'video' ? 'ویدیویی' : visit.type === 'follow' ? 'پیگیری' : 'حضوری'}</b></div>
    </div>
    <div class="appt-card__actions">
      ${visit.type === 'video' ? `<button class="btn btn--sm" style="flex:.9" data-action="open-video" data-id="${visit.id}">${icon('video', 15)} ورود به ویزیت</button>` : ''}
      <button class="btn btn--soft btn--sm" style="flex:1" data-appt-action="detail" data-id="${visit.id}">${icon('file', 15)} جزئیات نوبت</button>
      <button class="btn btn--sm" style="flex:.8" data-appt-action="reschedule" data-id="${visit.id}">${icon('calendar', 15)} تغییر زمان</button>
    </div>
  </article>`;
}
