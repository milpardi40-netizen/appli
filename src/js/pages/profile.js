/* ============================================================
   صفحهٔ پروفایل
   ============================================================ */

import { icon } from '../icons.js';
import { esc, fa } from '../utils.js';
import { sectionHead } from '../components.js';
import { user } from '../data.js';
import { getVisits } from '../state.js';
import { store } from '../utils.js';
import { THEMES, getTheme } from '../theme.js';
import { remindersOn, nextDose, prettyTime, notificationPermission } from '../meds.js';

export function profilePage() {
  const saved = store.read('profile', {});
  const me = { ...user, ...saved };
  const visits = getVisits();
  const rows = [
    { id: 'edit', label: 'ویرایش اطلاعات شخصی', icon: 'user', tone: 'tone-teal' },
    { id: 'insurance', label: 'بیمه و پوشش درمانی', icon: 'shield-check', tone: 'tone-aqua', end: user.insurance.split('—')[0].trim() },
    { id: 'address', label: 'نشانی و اطلاعات تماس', icon: 'map-pin', tone: 'tone-indigo' },
    { id: 'emergency', label: 'تماس اضطراری', icon: 'phone', tone: 'tone-rose', end: 'ثبت شده' },
    { id: 'security', label: 'حریم خصوصی و امنیت', icon: 'shield-check', tone: 'tone-teal' },
    { id: 'settings', label: 'تنظیمات اعلان‌ها', icon: 'bell', tone: 'tone-warn' },
    { id: 'about', label: 'دربارهٔ کورا‌هلث و پشتیبانی', icon: 'info', tone: 'tone-aqua' },
  ];

  return `
    <div class="profile-hero">
      <div class="profile-hero__avatar">
        <img src="${me.avatar}" alt="تصویر ${esc(me.fullName)}">
        <button data-action="edit-avatar" aria-label="تغییر تصویر">${icon('plus', 15)}</button>
      </div>
      <b>${esc(me.fullName)}</b>
      <small>${esc(me.mobile)} · عضو از مهر ۱۴۰۴</small>
      <div class="profile-stats">
        <div><b>${fa(visits.length)}</b><small>نوبت</small></div>
        <div><b>${fa(3)}</b><small>داروی فعال</small></div>
        <div><b>${esc(me.bloodType)}</b><small>گروه خونی</small></div>
      </div>
    </div>

    <section class="section">
      ${sectionHead('اطلاعات پزشکی', 'برای اورژانس و پذیرش')}
      <div class="card card--flat" style="padding:12px 14px">
        <div class="summary">
          <div class="summary__row"><span>کد ملی</span><b>${esc(me.nationalId)}</b></div>
          <div class="summary__row"><span>سال تولد</span><b>${esc(me.birth)}</b></div>
          <div class="summary__row"><span>بیمه</span><b>${esc(me.insurance)}</b></div>
          <div class="summary__row"><span>تماس اضطراری</span><b style="font-size:11px">${esc(me.emergency)}</b></div>
        </div>
      </div>
    </section>

    <section class="section">
      ${sectionHead('ظاهر و یادآورها', 'شخصی‌سازی اپ')}
      <div class="card card--flat" style="display:grid;gap:12px">
        <div>
          <b style="font-size:12px">تم نمایش</b>
          <p class="tiny muted" style="margin-bottom:8px">حالت تاریک برای استفادهٔ شبانه و صرفه‌جویی باتری.</p>
          <div class="segment" role="group" aria-label="انتخاب تم">
            ${THEMES.map(
              (t) => `<button type="button" data-action="set-theme" data-theme-id="${t.id}"
                aria-selected="${getTheme() === t.id}" style="display:flex;align-items:center;justify-content:center;gap:6px">
                ${icon(t.icon, 15)} ${t.label}</button>`
            ).join('')}
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
          <div>
            <b style="font-size:12px">یادآور دارو</b>
            <p class="tiny muted">${nextDose() ? `دوز بعدی ${prettyTime(nextDose().time)}` : 'دوز بعدی برای امروز نمانده'} · ${notificationPermission() === 'granted' ? 'اعلان مجاز' : 'اعلان مرورگر غیرفعال'}</p>
          </div>
          <button class="chip-toggle" data-action="toggle-reminders" aria-pressed="${remindersOn()}">
            ${remindersOn() ? 'فعال' : 'خاموش'}
          </button>
        </div>
        <div class="summary">
          <div class="summary__row"><span>${icon('bell', 14)} اعلان مرورگر</span>
            <button class="link" data-action="${notificationPermission() === 'default' ? 'enable-notifications' : 'test-reminder'}">
              ${notificationPermission() === 'granted' ? 'آزمایش اعلان' : notificationPermission() === 'default' ? 'فعال‌سازی' : 'آزمایش درون‌برنامه'}
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      ${sectionHead('تنظیمات حساب', 'مدیریت اطلاعات و امنیت')}
      <div class="list">
        ${rows
          .map(
            (r) => `<button class="row" data-setting="${r.id}">
              <span class="row__icon ${r.tone}">${icon(r.icon, 18)}</span>
              <span class="row__main"><b>${esc(r.label)}</b></span>
              <span class="row__end">${r.end ? `<span class="tiny muted">${esc(r.end)}</span>` : ''}${icon('chevron_left', 15)}</span>
            </button>`
          )
          .join('')}
      </div>
    </section>

    <section class="section">
      <div class="card card--flat" style="display:flex;gap:12px;align-items:center">
        <span class="row__icon tone-aqua">${icon('message', 18)}</span>
        <div style="flex:1">
          <b style="font-size:13px">پشتیبانی کورا‌هلث</b>
          <p class="tiny muted">۲۴ ساعته، پاسخ‌گویی درون‌برنامه</p>
        </div>
        <button class="btn btn--sm" data-setting="support">گفت‌وگو</button>
      </div>
      <button class="btn btn--danger btn--block" style="margin-top:10px" data-setting="logout">${icon('logout', 17)} خروج از حساب</button>
      <p class="tiny muted" style="text-align:center;margin-top:8px">تم فعلی: ${THEMES.find((t) => t.id === getTheme())?.label || 'روشن'}</p>
      <p class="tiny muted" style="text-align:center;margin-top:10px">کورا‌هلث — نسخهٔ نمایشی ۱٫۰</p>
    </section>
    <div style="height:8px"></div>
  `;
}

/* ---------- صفحهٔ ویرایش پروفایل ---------- */
export function editProfilePage() {
  const me = { ...user, ...store.read('profile', {}) };
  return `
    <div style="margin-top:14px">
      <div class="form-grid">
        <div class="field"><label for="pf-name">نام و نام خانوادگی</label><input id="pf-name" value="${esc(me.fullName)}"></div>
        <div class="field"><label for="pf-phone">شمارهٔ موبایل</label><input id="pf-phone" value="${esc(me.mobile)}" inputmode="tel"></div>
        <div class="field"><label for="pf-birth">سال تولد</label><input id="pf-birth" value="${esc(me.birth)}"></div>
        <div class="field"><label for="pf-blood">گروه خونی</label>
          <select id="pf-blood">${['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => `<option ${b === me.bloodType ? 'selected' : ''}>${b}</option>`).join('')}</select>
        </div>
        <div class="field"><label for="pf-address">نشانی</label><textarea id="pf-address" rows="2">${esc(me.address)}</textarea></div>
        <div class="field"><label for="pf-emergency">تماس اضطراری</label><input id="pf-emergency" value="${esc(me.emergency)}"></div>
      </div>
      <button class="btn btn--block" style="margin-top:14px" data-action="save-profile">${icon('check', 17)} ذخیرهٔ تغییرات</button>
    </div>`;
}
