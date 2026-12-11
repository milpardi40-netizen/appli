/* ============================================================
   صفحهٔ رزرو نوبت — استپر ۴ مرحله‌ای
   ============================================================ */

import { icon } from '../icons.js';
import { esc, fa, faNum, formatDate, todayJalali, uid } from '../utils.js';
import { calendar, stepper, emptyState, notice } from '../components.js';
import { doctors, visitTypes, slotPool, takenSlots } from '../data.js';
import { state, setBooking, goTab, addVisit } from '../state.js';

const STEPS = ['پزشک', 'تاریخ', 'ساعت', 'تأیید'];

export function bookingPage() {
  const b = state.booking;
  const doctor = doctors.find((d) => d.id === b.doctorId) || doctors[0];

  if (!b.doctorId) {
    return `<div style="padding-top:8px">
      ${emptyState({
        iconName: 'calendar',
        title: 'پزشکی انتخاب نشده',
        body: 'ابتدا پزشک موردنظرتان را از فهرست پزشکان انتخاب کنید.',
        actionLabel: 'انتخاب پزشک',
        action: 'goto-doctors',
      })}
    </div>`;
  }

  return `
    <div class="section__head" style="margin:4px 0 6px">
      <div><h2 style="font-size:19px">رزرو نوبت</h2><small>مرحلهٔ ${fa(b.step)} از ۴</small></div>
      <button class="link" data-action="change-doctor">تغییر پزشک</button>
    </div>

    ${stepper(STEPS, b.step)}

    <div class="doc-mini card card--flat" style="display:flex;gap:12px;align-items:center;margin-top:12px">
      <img src="${doctor.image}" alt="" style="width:48px;height:48px;border-radius:11px;object-fit:cover;object-position:center 20%">
      <div style="flex:1;min-width:0">
        <b style="font-size:13px;display:block">${esc(doctor.name)}</b>
        <small class="tiny muted">${esc(doctor.title)} · ★ ${fa(doctor.rating)}</small>
      </div>
      <span class="badge badge--teal">${doctor.insurance ? 'بیمه پذیرش' : 'آزاد'}</span>
    </div>

    <div style="margin-top:14px">${stepBody(b, doctor)}</div>

    ${footer(b, doctor)}
    <div class="notice notice--info" style="margin-top:12px">
      ${icon('info', 16)}
      <span>این نسخهٔ نمایشی است؛ پرداخت انجام نمی‌شود و نوبت فقط در همین مرورگر ذخیره می‌شود.</span>
    </div>
  `;
}

function stepBody(b, doctor) {
  if (b.step === 1) {
    const type = visitTypes.find((t) => t.id === b.type) || visitTypes[0];
    return `
      <h3 class="strong" style="font-size:14px;margin-bottom:8px">نوع ویزیت</h3>
      <div class="type-grid">
        ${visitTypes
          .map(
            (t) => `<button class="type-card" data-visit-type="${t.id}" aria-pressed="${b.type === t.id}">
              <span class="type-card__icon">${icon(t.icon, 17)}</span>
              <b>${t.label}</b>
              <small>${t.delta === 0 ? 'هزینهٔ کامل' : `${faNum(Math.abs(t.delta) / 1000)} هزار کمتر`}</small>
            </button>`
          )
          .join('')}
      </div>
      <div class="card" style="margin-top:12px">
        <p class="tiny muted" style="line-height:1.9">${esc(doctor.about)}</p>
        <div class="inline" style="margin-top:10px">
          <span class="badge badge--muted">${icon('map-pin', 12)} ${esc(doctor.room)}</span>
          <span class="badge badge--muted">${icon('clock', 12)} ۳۰ دقیقه</span>
        </div>
      </div>
      <div class="card card--flat" style="margin-top:10px;display:flex;justify-content:space-between;align-items:center">
        <span class="tiny muted">هزینهٔ ویزیت ${esc(type.label)}</span>
        <b style="font-size:15px;color:var(--teal-800)">${faNum(doctor.fee + type.delta)} تومان</b>
      </div>`;
  }

  if (b.step === 2) {
    const today = todayJalali();
    const cal = state.booking.cal || { jy: today.jy, jm: today.jm };
    return `
      <h3 class="strong" style="font-size:14px;margin-bottom:8px">تاریخ ویزیت</h3>
      ${calendar({ jy: cal.jy, jm: cal.jm, selected: b.date, minDate: today })}
      ${b.date ? `<div class="notice notice--info" style="margin-top:10px">${icon('calendar-check', 16)}<span>تاریخ انتخاب‌شده: <b>${fmt(b.date)}</b></span></div>` : ''}
      <p class="tiny muted" style="margin-top:8px">روزهای گذشته و بیش از ۳۰ روز آینده قابل انتخاب نیست.</p>`;
  }

  if (b.step === 3) {
    if (!b.date) return emptyState({ iconName: 'calendar', title: 'ابتدا تاریخ را انتخاب کنید', body: 'در مرحلهٔ قبل روز مراجعه را مشخص کنید.', actionLabel: 'بازگشت', action: 'prev-step' });
    const taken = takenSlots(b.doctorId, b.date);
    const free = slotPool.filter((s) => !taken.has(s));
    return `
      <h3 class="strong" style="font-size:14px;margin-bottom:2px">ساعت ویزیت</h3>
      <p class="tiny muted" style="margin-bottom:10px">${fmt(b.date)} · ${fa(free.length)} زمان آزاد</p>
      ${free.length ? `<div class="slots">
        ${slotPool
          .map((s) => `<button class="slot" data-slot="${s}" aria-pressed="${b.time === s}"
            ${taken.has(s) ? 'disabled aria-label="پر"' : ''}>${s}</button>`)
          .join('')}
      </div>` : emptyState({ iconName: 'clock', title: 'ساعت خالی نیست', body: 'برای این روز زمان آزادی نمانده؛ روز دیگری را امتحان کنید.', actionLabel: 'انتخاب تاریخ دیگر', action: 'prev-step' })}
      <div class="inline" style="margin-top:12px">
        <span class="badge badge--muted"><span class="dot"></span>آزاد</span>
        <span class="badge badge--muted" style="opacity:.6"><span class="dot"></span>پر</span>
      </div>`;
  }

  /* مرحلهٔ ۴ — تأیید */
  const type = visitTypes.find((t) => t.id === b.type) || visitTypes[0];
  const fee = doctor.fee + type.delta;
  return `
    <h3 class="strong" style="font-size:14px;margin-bottom:8px">بازبینی و تأیید</h3>
    <div class="card">
      <div class="summary">
        <div class="summary__row"><span>${icon('stethoscope', 15)} پزشک</span><b>${esc(doctor.name)}</b></div>
        <div class="summary__row"><span>${icon('video', 15)} نوع ویزیت</span><b>${esc(type.label)}</b></div>
        <div class="summary__row"><span>${icon('calendar', 15)} تاریخ</span><b>${fmt(b.date)}</b></div>
        <div class="summary__row"><span>${icon('clock', 15)} ساعت</span><b>${esc(b.time)}</b></div>
        <div class="summary__row"><span>${icon('map-pin', 15)} محل</span><b style="max-width:60%;text-align:left">${esc(doctor.room)}</b></div>
        <div class="summary__row"><span>${icon('wallet', 15)} هزینه</span><b class="summary__total">${faNum(fee)} تومان</b></div>
      </div>
    </div>
    <div class="field" style="margin-top:12px">
      <label for="bookingNote">توضیح برای پزشک (اختیاری)</label>
      <textarea id="bookingNote" rows="3" placeholder="مثلاً: سردرد دوره‌ای دارم و آزمایش اخیر…">${esc(state.bookingNote || '')}</textarea>
    </div>
    ${notice('لغو رایگان تا ۶ ساعت قبل از نوبت. با تأیید، نوبت در همین مرورگر ذخیره می‌شود.', 'info')}
  `;
}

function footer(b, doctor) {
  if (b.step === 4) {
    const type = visitTypes.find((t) => t.id === b.type) || visitTypes[0];
    return `<div style="display:flex;gap:8px;margin-top:14px">
      <button class="btn btn--ghost" data-action="prev-step" style="flex:.45">${icon('arrow_right', 17)} ویرایش</button>
      <button class="btn" style="flex:1" data-action="confirm-booking"
        data-fee="${doctor.fee + type.delta}">${icon('check-circle', 18)} تأیید و پرداخت ${faNum(doctor.fee + type.delta)}</button>
    </div>`;
  }
  const blocked = (b.step === 2 && !b.date) || (b.step === 3 && !b.time);
  return `<div style="display:flex;gap:8px;margin-top:14px">
    <button class="btn btn--ghost" data-action="prev-step" style="flex:.45" ${b.step === 1 ? '' : ''}>${icon('arrow_right', 17)}</button>
    <button class="btn" style="flex:1" data-action="next-step" ${blocked ? 'disabled' : ''}>
      ${b.step === 3 ? 'ادامه و بازبینی' : 'ادامه'} ${icon('arrow_left', 17)}
    </button>
  </div>`;
}

function parseKey(key) {
  const [jy, jm, jd] = key.split('-').map(Number);
  return { jy, jm, jd };
}

/** تاریخ خوانا از کلید تاریخ */
function fmt(key) {
  const { jy, jm, jd } = parseKey(key);
  return formatDate(jy, jm, jd);
}

/* ---------- کنش‌ها ---------- */

export function handleBookingAction(action, el) {
  const b = state.booking;
  if (action === 'next-step') {
    if (b.step === 2 && !b.date) return;
    if (b.step === 3 && !b.time) return;
    setBooking({ step: Math.min(4, b.step + 1) });
  }
  if (action === 'prev-step') {
    if (b.step === 1) { goTab('doctors'); return; }
    setBooking({ step: b.step - 1 });
  }
  if (action === 'change-doctor') {
    goTab('doctors');
  }
  if (action === 'confirm-booking') {
    const doctor = doctors.find((d) => d.id === b.doctorId);
    const type = visitTypes.find((t) => t.id === b.type) || visitTypes[0];
    const { jy, jm, jd } = parseKey(b.date);
    const visit = {
      id: uid(),
      code: String(Math.floor(1000 + Math.random() * 8999)),
      doctorId: b.doctorId,
      type: b.type,
      date: { jy, jm, jd },
      time: b.time,
      status: 'confirmed',
      note: state.bookingNote || '',
      fee: doctor.fee + type.delta,
    };
    addVisit(visit);
    state.bookingNote = '';
    setBooking({ step: 1, time: null, date: null });
    goTab('health', { name: 'visit-success', params: { id: visit.id } });
  }
}
