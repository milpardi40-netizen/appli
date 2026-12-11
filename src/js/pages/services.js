/* ============================================================
   صفحهٔ خدمات
   ============================================================ */

import { icon } from '../icons.js';
import { esc } from '../utils.js';
import { sectionHead, emptyState, notice } from '../components.js';
import { services, faq } from '../data.js';

const TONE = {
  teal: 'tone-teal',
  aqua: 'tone-aqua',
  warn: 'tone-warn',
  indigo: 'tone-indigo',
  rose: 'tone-rose',
  danger: 'tone-danger',
};

export function servicesPage() {
  return `
    <div class="section__head" style="margin:6px 0 12px">
      <div><h2 style="font-size:19px">خدمات</h2><small>همهٔ مسیرهای مراقبت در یک‌جا</small></div>
    </div>

    <div class="card card--mint" style="display:flex;gap:12px;align-items:center">
      <span class="row__icon" style="background:#fff;color:var(--teal-700)">${icon('sparkle', 19)}</span>
      <div style="flex:1">
        <b style="font-size:13px">مراقبت هوشمند</b>
        <p class="tiny muted">بر اساس سوابق شما، خدمات مرتبط پیشنهاد می‌شود.</p>
      </div>
    </div>

    <section class="section">
      ${sectionHead('خدمات درمانی', 'انتخاب کنید و ادامه دهید')}
      <div class="service-grid">
        ${services
          .map(
            (s) => `<button class="service-card" data-action="service" data-id="${s.id}">
              <span class="service-card__icon ${TONE[s.tone] || 'tone-teal'}">${icon(s.icon, 20)}</span>
              <b>${esc(s.label)}</b>
              <small>${esc(s.desc)}</small>
            </button>`
          )
          .join('')}
      </div>
    </section>

    <section class="section">
      ${sectionHead('سوالات پرتکرار', 'پاسخ سریع')}
      <div class="list">
        ${faq
          .map(
            (f, i) => `<button class="row" data-faq="${i}" style="align-items:flex-start">
              <span class="row__icon tone-teal">${icon('info', 17)}</span>
              <span class="row__main"><b>${esc(f.q)}</b><small style="white-space:normal">${esc(f.a)}</small></span>
            </button>`
          )
          .join('')}
      </div>
    </section>

    <section class="section">
      <div class="card" style="display:flex;gap:12px;align-items:center">
        <span class="row__icon tone-danger">${icon('ambulance', 19)}</span>
        <div style="flex:1">
          <b style="font-size:13px">اورژانس ۱۱۵</b>
          <p class="tiny muted">در شرایط تهدیدکنندهٔ جان، فوراً تماس بگیرید.</p>
        </div>
        <a class="btn btn--sm" href="tel:115">${icon('phone', 15)} تماس</a>
      </div>
    </section>
    <div style="height:8px"></div>
  `;
}

/* ---------- صفحهٔ خدمات در حال توسعه ---------- */
export function serviceDetailPage({ id }) {
  const s = services.find((x) => x.id === id);
  if (!s) return emptyState({ iconName: 'alert', title: 'خدمت پیدا نشد', body: 'این خدمت در دسترس نیست.', actionLabel: 'بازگشت', action: 'back' });
  return `
    <div style="margin-top:14px">
      <div class="card" style="text-align:center;display:grid;justify-items:center;gap:10px">
        <span class="service-card__icon ${TONE[s.tone] || 'tone-teal'}" style="width:56px;height:56px">${icon(s.icon, 26)}</span>
        <b style="font-size:16px">${esc(s.label)}</b>
        <p class="tiny muted" style="max-width:32ch">${esc(s.desc)}</p>
      </div>
      ${notice('این خدمت در نسخهٔ نمایشی پیاده نشده است. برای ادامه، با پشتیبانی هماهنگ کنید یا در نسخهٔ بعدی از آن استفاده کنید.', 'info')}
      <div class="stack" style="margin-top:14px">
        <button class="btn btn--block" data-action="service-request" data-id="${s.id}">${icon('message', 17)} درخواست هماهنگی</button>
        <button class="btn btn--ghost btn--block" data-action="back">بازگشت</button>
      </div>
    </div>`;
}
