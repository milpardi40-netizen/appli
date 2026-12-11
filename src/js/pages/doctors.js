/* ============================================================
   صفحهٔ پزشکان
   ============================================================ */

import { icon } from '../icons.js';
import { esc, fa, faNum } from '../utils.js';
import { doctorCard, emptyState } from '../components.js';
import { doctors, specialties } from '../data.js';
import { state } from '../state.js';

const SORTS = [
  { id: 'all', label: 'همه' },
  { id: 'today', label: 'نوبت امروز' },
  { id: 'top', label: 'برترین‌ها' },
  { id: 'cheap', label: 'ارزان‌ترین' },
];

export function doctorsPage() {
  return `
    <div class="doctors-page">
      <div class="section__head" style="margin:6px 0 12px">
        <div>
          <h2 style="font-size:19px">پزشکان</h2>
          <small>${fa(doctors.length)} متخصص در دسترس</small>
        </div>
        <button class="icon-btn icon-btn--filled" data-action="filters" aria-label="فیلترها">${icon('sliders', 20)}</button>
      </div>

      <label class="search">
        ${icon('search', 18)}
        <input id="doctorSearch" type="search" placeholder="جست‌وجوی پزشک یا تخصص…" value="${esc(state.doctorQuery)}"
          autocomplete="off" aria-label="جست‌وجوی پزشک">
      </label>

      <div class="chips" role="group" aria-label="فیلتر تخصص">
        ${specialties
          .map(
            (s) => `<button class="chip" data-filter="${esc(s.id)}" aria-pressed="${state.doctorFilter === s.id}">${s.label}</button>`
          )
          .join('')}
      </div>

      <div class="chips" role="group" aria-label="ترتیب نمایش" style="margin-top:-4px">
        ${SORTS.map(
          (s) => `<button class="chip" data-sort="${s.id}" aria-pressed="${(state.doctorSort || 'all') === s.id}"
            style="font-size:11px;padding:6px 12px;min-height:32px">${s.label}</button>`
        ).join('')}
      </div>

      <div id="doctorList">${doctorList()}</div>
    </div>
  `;
}

export function doctorList() {
  const q = (state.doctorQuery || '').trim().toLowerCase();
  let list = doctors.filter((d) => {
    const matchSpec = !state.doctorFilter || state.doctorFilter === 'all' || d.specialty === state.doctorFilter;
    const matchQ = !q || `${d.name} ${d.specialty} ${d.title}`.toLowerCase().includes(q);
    return matchSpec && matchQ;
  });

  const sort = state.doctorSort || 'all';
  if (sort === 'today') list = list.filter((d) => d.next === 'امروز');
  if (sort === 'top') list = list.slice().sort((a, b) => b.rating - a.rating);
  if (sort === 'cheap') list = list.slice().sort((a, b) => a.fee - b.fee);

  if (!list.length) {
    return emptyState({
      iconName: 'search',
      title: 'پزشکی پیدا نشد',
      body: 'عبارت جست‌وجو یا فیلتر تخصص را تغییر دهید.',
      actionLabel: 'پاک کردن فیلترها',
      action: 'clear-filters',
    });
  }

  return `<p class="tiny muted" style="margin:2px 2px 10px">${faNum(list.length)} پزشک یافت شد</p>
    <div class="stack-3">${list.map(doctorCard).join('')}</div>
    <div class="notice notice--info" style="margin-top:12px">
      ${icon('info', 16)}
      <span>اطلاعات پزشکان و ساعت‌های آزاد در این نسخهٔ نمایشی است و برای رزرو واقعی اعتبارسنجی نمی‌شود.</span>
    </div>`;
}
