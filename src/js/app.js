/* ============================================================
   کورا‌هلث — پوستهٔ اپ، روتر و اتصال رخدادها
   ============================================================ */

import { icon } from './icons.js';
import { clockText, fa, store, esc, todayJalali, shiftMonth } from './utils.js';
import { homeAppbar, pagebar, tabbar } from './components.js';
import { notifications, user as seedUser } from './data.js';
import {
  state, subscribe, setTab, goTab, openScreen, back, setBooking, startBooking,
  cancelVisit, emit, getVisits,
} from './state.js';
import { homePage } from './pages/home.js';
import { doctorsPage, doctorList } from './pages/doctors.js';
import { bookingPage, handleBookingAction } from './pages/booking.js';
import { healthPage, visitDetailPage, successPage, recordDetailPage } from './pages/health.js';
import { profilePage, editProfilePage } from './pages/profile.js';
import { servicesPage, serviceDetailPage } from './pages/services.js';
import { videoRoomPage, chatPage, visitSummaryPage, sendMessage, callState, setCallState, clearChat } from './pages/visit.js';
import { initTheme, getTheme, setTheme, THEMES } from './theme.js';
import {
  getMeds, todaySchedule, takenToday, toggleTaken, addMed, removeMed, prettyTime,
  remindersOn, setRemindersOn, checkDue, armReminders,
  sendNotification, notificationPermission, requestNotificationPermission,
} from './meds.js';

const view = document.getElementById('view');
const appbarSlot = document.getElementById('appbar-slot');
const tabbarEl = document.getElementById('tabbar');
const toastHost = document.getElementById('toast-host');

/* ---------- نقشهٔ صفحه‌ها ---------- */
const SCREENS = {
  'visit-detail': { render: visitDetailPage, title: 'جزئیات نوبت', tab: 'health' },
  'visit-success': { render: successPage, title: 'ثبت نوبت', tab: 'health' },
  'record-detail': { render: recordDetailPage, title: 'جزئیات گزارش', tab: 'health' },
  'edit-profile': { render: editProfilePage, title: 'ویرایش اطلاعات', tab: 'profile' },
  'service-detail': { render: serviceDetailPage, title: 'خدمات', tab: 'services' },
  'notifications': { render: notificationsPage, title: 'اعلان‌ها', tab: 'home' },
  'appointments': { render: appointmentsPage, title: 'نوبت‌های من', tab: 'health' },
  'video-room': { render: videoRoomPage, title: 'ویزیت آنلاین', tab: 'health' },
  'chat': { render: chatPage, title: 'گفت‌وگو با پزشک', tab: 'health' },
  'visit-summary': { render: visitSummaryPage, title: 'خلاصهٔ ویزیت', tab: 'health' },
};

const TAB_VIEWS = {
  home: { render: homePage, bar: homeBar },
  doctors: { render: doctorsPage, bar: 'doctors' },
  booking: { render: bookingPage, bar: 'booking' },
  health: { render: healthPage, bar: 'health' },
  services: { render: servicesPage, bar: 'services' },
  profile: { render: profilePage, bar: 'profile' },
  // تب‌های نوار پایین: منزل · خدمات · سلامت من · پروفایل
  // «پزشکان»، «رزرو» و صفحه‌های جزئیات از مسیرهای بالای همین نقشه باز می‌شوند
};

/* ---------- رندر ---------- */
function render() {
  const screen = state.screen;
  let html = '';
  let bar = '';

  if (screen && SCREENS[screen.name]) {
    const def = SCREENS[screen.name];
    html = def.render(screen.params || {});
    bar = pagebar({
      title: def.title,
      sub: screen.params?.subtitle || '',
      actions: screen.params?.actions || [],
    });
  } else {
    const def = TAB_VIEWS[state.tab] || TAB_VIEWS.home;
    html = def.render();
    bar = typeof def.bar === 'function' ? def.bar() : staticBar(state.tab);
  }

  const sameView = lastKey === renderKey();
  const prevScroll = view.scrollTop;
  appbarSlot.innerHTML = bar;
  view.innerHTML = html;

  const activeTab = screen ? (SCREENS[screen.name]?.tab || state.tab) : state.tab;
  tabbarEl.innerHTML = tabbar(navActive(activeTab));
  view.scrollTop = sameView ? prevScroll : 0;
  updateStuck();
  lastKey = renderKey();
}

let lastKey = '';
function renderKey() {
  return state.screen ? `${state.screen.name}:${JSON.stringify(state.screen.params || {})}` : `tab:${state.tab}`;
}

function navActive(tab) {
  if (tab === 'booking') return 'home';
  if (tab === 'doctors') return 'home';
  return tab;
}

function homeBar() {
  const saved = store.read('profile', {});
  const fullName = saved.fullName || seedUser.fullName;
  const unread = notifications.some((n) => n.unread && !store.read('notifRead', []).includes(n.id));
  return homeAppbar(
    { firstName: fullName.split(' ')[0], avatar: saved.avatar || seedUser.avatar },
    unread,
    getTheme()
  );
}

function staticBar(tab) {
  const titles = {
    doctors: { title: 'پزشکان', sub: 'جست‌وجو و رزرو نوبت' },
    health: { title: 'سلامت من', sub: 'پرونده، نوبت و دارو' },
    services: { title: 'خدمات', sub: 'همهٔ خدمات کورا‌هلث' },
    profile: { title: 'پروفایل', sub: 'حساب کاربری من' },
    booking: { title: 'رزرو نوبت', sub: 'در چند مرحله' },
  };
  const t = titles[tab] || titles.doctors;
  // پزشکان زیرمجموعهٔ منزل است؛ دکمهٔ بازگشت لازم دارد
  const withBack = tab === 'doctors';
  const theme = getTheme();
  return `<header class="pagebar" id="appbar" style="padding-bottom:10px">
    ${withBack ? `<button class="icon-btn" data-action="goto-home" aria-label="بازگشت به خانه">${icon('arrow_right', 21)}</button>` : ''}
    <div style="flex:1;min-width:0">
      <h1 style="margin:0;font-size:18px;font-weight:800">${t.title}</h1>
      <span class="pagebar__sub">${t.sub}</span>
    </div>
    ${tab === 'profile' ? `<button class="icon-btn" data-action="cycle-theme" aria-label="تغییر تم">${icon(theme === 'dark' ? 'moon' : 'sun', 20)}</button>` : ''}
  </header>`;
}

/* ---------- صفحه‌های تکمیلی ---------- */
function notificationsPage() {
  const read = store.read('notifRead', []);
  return `<div style="margin-top:14px" class="list">
    ${notifications
      .map(
        (n) => `<div class="row" style="align-items:flex-start">
          <span class="row__icon ${n.unread && !read.includes(n.id) ? 'tone-teal' : 'tone-aqua'}">${icon(n.icon, 18)}</span>
          <span class="row__main">
            <b>${esc(n.title)} ${n.unread && !read.includes(n.id) ? '<span class="dot" style="display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--danger);vertical-align:middle"></span>' : ''}</b>
            <small style="white-space:normal">${esc(n.body)}</small>
            <small>${esc(n.time)}</small>
          </span>
        </div>`
      )
      .join('')}
  </div>
  ${read.length ? '' : `<button class="btn btn--ghost btn--block" style="margin-top:12px" data-action="read-all">${icon('check', 16)} همه خوانده شد</button>`}`;
}

function appointmentsPage() {
  return `<div style="margin-top:14px">${appointmentsBody()}</div>`;
}

function appointmentsBody() {
  return `<p class="tiny muted">برای مدیریت، روی هر نوبت بزنید.</p>
  <div class="stack-3" style="margin-top:10px">
    ${getVisits()
      .map((v) => `<button class="row" data-appt-action="detail" data-id="${v.id}">
        <span class="row__icon tone-teal">${icon('calendar-check', 18)}</span>
        <span class="row__main"><b>${esc(v.time)} — ${v.status === 'confirmed' ? 'تأییدشده' : 'در انتظار'}</b>
        <small>${fa(v.date.jd)}/${fa(v.date.jm)}/${fa(v.date.jy)}</small></span>
        <span class="row__end">${icon('chevron_left', 15)}</span>
      </button>`)
      .join('')}
  </div>`;
}

/* ---------- توست ---------- */
export function toast(message, tone = 'ok') {
  const el = document.createElement('div');
  el.className = `toast ${tone === 'warn' ? 'toast--warn' : ''}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `${icon(tone === 'warn' ? 'alert' : 'check-circle', 17)}<span>${esc(message)}</span>`;
  toastHost.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity 200ms, transform 200ms';
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    setTimeout(() => el.remove(), 220);
  }, 2600);
}

/* ---------- رخدادها: کلیک سراسری ---------- */
document.addEventListener('click', (e) => {
  const tabBtn = e.target.closest('[data-tab]');
  if (tabBtn) {
    setTab(tabBtn.dataset.tab);
    return;
  }

  const backBtn = e.target.closest('[data-action="back"]');
  if (backBtn) { back(); return; }

  const actionEl = e.target.closest('[data-action]');
  if (actionEl) {
    handleAction(actionEl);
    return;
  }

  const bookBtn = e.target.closest('[data-book]');
  if (bookBtn) {
    startBooking(bookBtn.dataset.book);
    return;
  }

  const filterBtn = e.target.closest('[data-filter]');
  if (filterBtn) {
    state.doctorFilter = filterBtn.dataset.filter;
    emit();
    return;
  }

  const sortBtn = e.target.closest('[data-sort]');
  if (sortBtn) {
    state.doctorSort = sortBtn.dataset.sort;
    emit();
    return;
  }

  const typeBtn = e.target.closest('[data-visit-type]');
  if (typeBtn) {
    setBooking({ type: typeBtn.dataset.visitType });
    return;
  }

  const calNav = e.target.closest('[data-cal-nav]');
  if (calNav) {
    const { jy, jm } = currentMonth();
    const delta = Number(calNav.dataset.calNav);
    setBooking({ cal: shiftMonth(jy, jm, delta) });
    return;
  }

  const calDay = e.target.closest('[data-cal-day]');
  if (calDay) {
    const { jy, jm } = state.booking.cal || currentMonth();
    const day = Number(calDay.dataset.calDay);
    setBooking({ date: `${jy}-${jm}-${day}` });
    return;
  }

  const slotBtn = e.target.closest('[data-slot]');
  if (slotBtn) {
    setBooking({ time: slotBtn.dataset.slot });
    return;
  }

  const htab = e.target.closest('[data-htab]');
  if (htab) {
    state.healthTab = htab.dataset.htab;
    emit();
    return;
  }

  const medToggle = e.target.closest('[data-med-toggle]');
  if (medToggle) {
    toggleTaken(medToggle.dataset.medToggle);
    toast(takenToday(medToggle.dataset.medToggle) ? 'مصرف ثبت شد' : 'علامت مصرف برداشته شد');
    return;
  }

  const medDelete = e.target.closest('[data-med-delete]');
  if (medDelete) {
    removeMed(medDelete.dataset.medDelete);
    toast('دارو حذف شد', 'warn');
    return;
  }

  const callBtn = e.target.closest('[data-call]');
  if (callBtn) {
    const which = callBtn.dataset.call;
    if (which === 'end') {
      const seconds = stopCallTimer();
      setCallState({ connected: false, seconds: 0 });
      const visit = getVisits()[0];
      openScreen('visit-summary', { id: visit?.id, seconds });
      return;
    }
    const current = callState();
    setCallState({ [which]: !current[which] });
    emit();
    return;
  }

  const quick = e.target.closest('[data-quick]');
  if (quick) {
    const input = document.getElementById('chatInput');
    if (input) { input.value = quick.dataset.quick; input.focus(); }
    return;
  }

  const recordBtn = e.target.closest('[data-record]');
  if (recordBtn) {
    openScreen('record-detail', { id: recordBtn.dataset.record });
    return;
  }

  const setting = e.target.closest('[data-setting]');
  if (setting) {
    const id = setting.dataset.setting;
    if (id === 'edit') openScreen('edit-profile');
    else if (id === 'logout') toast('در نسخهٔ نمایشی، خروج از حساب غیرفعال است', 'warn');
    else if (id === 'about') setTab('services');
    else if (id === 'support') toast('گفت‌وگوی پشتیبانی به‌زودی متصل می‌شود', 'warn');
    else toast('این بخش در نسخهٔ بعدی فعال می‌شود', 'warn');
    return;
  }

  const apptAction = e.target.closest('[data-appt-action]');
  if (apptAction) {
    const id = apptAction.dataset.id;
    if (apptAction.dataset.apptAction === 'detail') {
      openScreen('visit-detail', { id });
    } else {
      const v = getVisits().find((x) => x.id === id);
      if (v) {
        startBooking(v.doctorId, { type: v.type, date: `${v.date.jy}-${v.date.jm}-${v.date.jd}`, step: 2 });
      }
    }
    return;
  }

  const faqRow = e.target.closest('[data-faq]');
  if (faqRow) return;

  const backdrop = e.target.closest('.sheet-backdrop');
  if (backdrop && !e.target.closest('.sheet')) closeSheet();
});

/* ---------- کنش‌های داده‌ای ---------- */
function handleAction(el) {
  const action = el.dataset.action;

  // ناوبری
  if (action === 'goto-doctors') return setTab('doctors');
  if (action === 'goto-health') return setTab('health');
  if (action === 'goto-home') return setTab('home');
  if (action === 'goto-services') return setTab('services');
  if (action === 'goto-appointments') return openScreen('appointments');
  if (action === 'goto-records') { state.healthTab = 'records'; return setTab('health'); }
  if (action === 'quick') {
    const t = el.dataset.target;
    if (t === 'services') return setTab('services');
    if (t === 'booking') return setTab('doctors');
    if (t === 'medicines') { state.healthTab = 'meds'; return setTab('health'); }
    return setTab(t);
  }
  if (action === 'service') {
    const id = el.dataset.id;
    if (id === 'doctors') return setTab('doctors');
    if (id === 'records') { state.healthTab = 'records'; return setTab('health'); }
    if (id === 'medicines') { state.healthTab = 'meds'; return setTab('health'); }
    if (id === 'emergency') { toast('تماس با اورژانس ۱۱۵', 'warn'); return; }
    openScreen('service-detail', { id });
    return;
  }
  if (action === 'notifications') {
    store.write('notifRead', notifications.map((n) => n.id));
    openScreen('notifications');
    return;
  }
  if (action === 'read-all') {
    store.write('notifRead', notifications.map((n) => n.id));
    toast('همهٔ اعلان‌ها خوانده شد');
    return;
  }
  if (action === 'clear-filters') {
    state.doctorFilter = 'all';
    state.doctorSort = 'all';
    state.doctorQuery = '';
    emit();
    return;
  }
  if (action === 'filters') {
    sheet(`
      <h2>فیلتر پزشکان</h2>
      <div class="stack-3">
        <div class="field"><label for="f-spec">تخصص</label>
          <select id="f-spec">
            <option value="all">همهٔ تخصص‌ها</option>
            <option value="قلب و عروق">قلب و عروق</option>
            <option value="داخلی">داخلی</option>
            <option value="اطفال">اطفال</option>
            <option value="پوست و مو">پوست و مو</option>
            <option value="زنان">زنان</option>
          </select>
        </div>
        <div class="field"><label for="f-sort">ترتیب</label>
          <select id="f-sort">
            <option value="all">پیشنهادی</option>
            <option value="today">نوبت امروز</option>
            <option value="top">بیشترین امتیاز</option>
            <option value="cheap">ارزان‌ترین</option>
          </select>
        </div>
        <button class="btn btn--block" data-action="apply-filters">${icon('check', 17)} اعمال فیلتر</button>
      </div>`);
    return;
  }
  if (action === 'apply-filters') {
    const spec = document.getElementById('f-spec')?.value || 'all';
    const sort = document.getElementById('f-sort')?.value || 'all';
    state.doctorFilter = spec;
    state.doctorSort = sort;
    closeSheet();
    emit();
    return;
  }
  if (action === 'change-doctor') { setTab('doctors'); return; }
  if (action === 'next-step' || action === 'prev-step' || action === 'confirm-booking') {
    handleBookingAction(action, el);
    return;
  }
  if (action === 'cancel-visit') {
    cancelVisit(el.dataset.id);
    toast('نوبت لغو شد', 'warn');
    back();
    return;
  }
  if (action === 'add-med') {
    sheet(`
      <h2>افزودن دارو</h2>
      <div class="stack-3">
        <div class="field"><label for="m-name">نام دارو</label><input id="m-name" placeholder="مثلاً قرص متفورمین ۵۰۰" required></div>
        <div class="field"><label for="m-dose">دوز هر نوبت</label><input id="m-dose" placeholder="۱ قرص"></div>
        <div class="field"><label for="m-time">ساعت مصرف</label><input id="m-time" type="time" value="08:00"></div>
        <div class="field"><label for="m-repeat">تکرار</label>
          <select id="m-repeat">
            <option value="daily">هر روز</option>
            <option value="alternate">یک روز در میان</option>
            <option value="weekly">هفته‌ای یک‌بار</option>
          </select>
        </div>
        <div class="field"><label for="m-duration">مدت دوره</label><input id="m-duration" placeholder="مثلاً ۳۰ روز"></div>
        <div class="field"><label for="m-instruction">توضیح مصرف</label><input id="m-instruction" placeholder="پس از غذا همراه با آب"></div>
        <button class="btn btn--block" data-action="save-med">${icon('check', 17)} ذخیره و فعال‌سازی یادآور</button>
      </div>`);
    return;
  }
  if (action === 'save-med') {
    const name = document.getElementById('m-name')?.value?.trim();
    const time = document.getElementById('m-time')?.value;
    if (!name) { toast('نام دارو را وارد کنید', 'warn'); return; }
    if (!time) { toast('ساعت مصرف را انتخاب کنید', 'warn'); return; }
    const med = addMed({
      name,
      dose: document.getElementById('m-dose')?.value?.trim(),
      time,
      repeat: document.getElementById('m-repeat')?.value || 'daily',
      duration: document.getElementById('m-duration')?.value?.trim(),
      instruction: document.getElementById('m-instruction')?.value?.trim(),
    });
    closeSheet();
    toast(`«${med.name}» در ساعت ${prettyTime(med.time)} یادآوری می‌شود`);
    return;
  }
  if (action === 'take-next') {
    toggleTaken(el.dataset.id);
    toast('دوز مصرف‌شده ثبت شد');
    return;
  }
  if (action === 'toggle-reminders') {
    const next = !remindersOn();
    setRemindersOn(next);
    toast(next ? 'یادآور دارو فعال شد' : 'یادآور دارو خاموش شد', next ? 'ok' : 'warn');
    return;
  }
  if (action === 'enable-notifications') {
    requestNotificationPermission().then((res) => {
      if (res === 'granted') toast('اعلان مرورگر فعال شد');
      else if (res === 'denied') toast('اجازهٔ اعلان داده نشد؛ یادآور درون‌برنامه‌ای فعال است', 'warn');
      else toast('مرورگر از اعلان پشتیبانی نمی‌کند', 'warn');
    });
    return;
  }
  if (action === 'test-reminder') {
    fireReminder([{ name: 'قرص نمونه', dose: '۱ عدد', time: '08:00' }]);
    return;
  }
  if (action === 'cycle-theme') {
    const order = THEMES.map((t) => t.id);
    const next = order[(order.indexOf(getTheme()) + 1) % order.length];
    setTheme(next);
    toast(`تم ${THEMES.find((t) => t.id === next).label} فعال شد`);
    return;
  }
  if (action === 'set-theme') {
    const next = el.dataset.themeId || el.dataset.theme;
    setTheme(next);
    toast(`تم ${THEMES.find((t) => t.id === next).label} فعال شد`);
    emit();
    return;
  }
  if (action === 'switch-tab') {
    state.healthTab = el.dataset.htab;
    emit();
    return;
  }
  if (action === 'doc-open') {
    toast('پیش‌نمایش مدارک در نسخهٔ بعدی فعال می‌شود', 'warn');
    return;
  }
  if (action === 'open-video') { openScreen('video-room', { id: el.dataset.id }); return; }
  if (action === 'open-chat') {
    const target = el.dataset.id || getVisits()[0]?.id || '';
    state.currentVisitId = target;
    openScreen('chat', { id: target });
    return;
  }
  if (action === 'join-call') {
    setCallState({ connected: true, seconds: 0 });
    startCallTimer();
    toast('ویزیت آغاز شد');
    emit();
    return;
  }
  if (action === 'end-call') {
    const seconds = stopCallTimer();
    setCallState({ connected: false, seconds: 0 });
    openScreen('visit-summary', { id: el.dataset.id, seconds });
    return;
  }
  if (action === 'clear-chat') {
    clearChat(el.dataset.id);
    toast('گفت‌وگو پاک شد', 'warn');
    return;
  }
  if (action === 'mark-all-meds') {
    todaySchedule().forEach((m) => { if (!takenToday(m.id)) toggleTaken(m.id); });
    toast('همهٔ دوزهای امروز ثبت شد');
    return;
  }
  if (action === 'save-profile') {
    const patch = {
      fullName: document.getElementById('pf-name')?.value?.trim(),
      mobile: document.getElementById('pf-phone')?.value?.trim(),
      birth: document.getElementById('pf-birth')?.value?.trim(),
      bloodType: document.getElementById('pf-blood')?.value,
      address: document.getElementById('pf-address')?.value?.trim(),
      emergency: document.getElementById('pf-emergency')?.value?.trim(),
    };
    store.write('profile', patch);
    toast('اطلاعات شما ذخیره شد');
    back();
    return;
  }
  if (action === 'edit-avatar') { openScreen('edit-profile'); return; }
  if (action === 'service-request') {
    toast('درخواست شما ثبت شد؛ کارشناس تماس می‌گیرد');
    back();
    return;
  }
}

/* ---------- شیت ساده ---------- */
let sheetEl = null;
export function sheet(inner) {
  closeSheet();
  sheetEl = document.createElement('div');
  sheetEl.className = 'sheet-backdrop';
  sheetEl.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">
    <div class="sheet__grab"></div>${inner}
  </div>`;
  document.body.appendChild(sheetEl);
}
export function closeSheet() {
  if (sheetEl) { sheetEl.remove(); sheetEl = null; }
}

/* ---------- جست‌وجوی پزشک (بدون رندر کامل برای حفظ فوکوس) ---------- */
document.addEventListener('input', (e) => {
  if (e.target.id === 'doctorSearch') {
    state.doctorQuery = e.target.value;
    const box = document.getElementById('doctorList');
    if (box) box.innerHTML = doctorList();
    return;
  }
  if (e.target.id === 'bookingNote') {
    state.bookingNote = e.target.value;
  }
});

/* ---------- تقویم: ماه جاری ---------- */
function currentMonth() {
  const b = state.booking;
  return b.cal || todayJalali();
}

/* ---------- ابزار تاریخ پیش‌فرض ---------- */
function initMonth() {
  if (!state.booking.cal) {
    const t = todayJalali();
    state.booking.cal = { jy: t.jy, jm: t.jm };
  }
}

/* ---------- اسکرول سایهٔ هدر ---------- */
view.addEventListener('scroll', updateStuck, { passive: true });
function updateStuck() {
  const bar = document.getElementById('appbar');
  if (bar) bar.classList.toggle('is-stuck', view.scrollTop > 6);
}

/* ---------- ساعت نوار وضعیت ---------- */
function tickClock() {
  const el = document.getElementById('statusClock');
  if (el) el.textContent = clockText();
}
tickClock();
setInterval(tickClock, 15000);

/* ---------- گفت‌وگو ---------- */
document.addEventListener('submit', (e) => {
  if (e.target.id === 'chatForm') {
    e.preventDefault();
    const input = document.getElementById('chatInput');
    if (input && sendMessage(input.value)) input.value = '';
  }
});

/* ---------- زمان‌سنج تماس ---------- */
let callTimer = null;
function startCallTimer() {
  if (callTimer) return;
  callTimer = setInterval(() => {
    const c = callState();
    if (!c.connected) return;
    setCallState({ seconds: c.seconds + 1 });
    const label = document.getElementById('callTimer');
    if (label) {
      const s = c.seconds + 1;
      label.textContent = `${fa(String(Math.floor(s / 60)).padStart(2, '0'))}:${fa(String(s % 60).padStart(2, '0'))}`;
    }
  }, 1000);
}
function stopCallTimer() {
  const seconds = callState().seconds;
  if (callTimer) { clearInterval(callTimer); callTimer = null; }
  return seconds;
}

/* ---------- یادآور دارو ---------- */
function fireReminder(meds) {
  const names = meds.map((m) => m.name).join('، ');
  toast(`یادآور دارو: ${names} — همین حالا مصرف کنید`, 'warn');
  sendNotification('یادآور دارو | کورا‌هلث', `${names} در ساعت ${prettyTime(meds[0].time)}`);
  if (state.tab === 'health' && (state.healthTab || 'visits') === 'meds') emit();
}

/* ---------- پر کردن آیکون‌های استاتیک ---------- */
document.querySelectorAll('[data-icon]').forEach((el) => {
  el.innerHTML = icon(el.dataset.icon, 19);
});

/* ---------- بوت ---------- */
view.dataset.booted = '1';
const bootError = document.getElementById('bootError');
if (bootError) bootError.remove();
initTheme();
subscribe(render);
initMonth();
render();
startCallTimer();
armReminders(fireReminder);

/* مسیر از hash: #/doctors , #/booking/d2 */
function syncFromHash() {
  const hash = location.hash.replace(/^#\/?/, '');
  if (!hash) return;
  const [name, param] = hash.split('/');
  if (TAB_VIEWS[name]) { setTab(name); return; }
  if (name === 'doctor' && param) { startBooking(param); return; }
}

window.addEventListener('hashchange', syncFromHash);
syncFromHash();
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeSheet(); }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') tickClock();
});

/* دسترسی برای اشکال‌زدایی */
window.__cura = { state, render, setTab, goTab, getMeds, todaySchedule, checkDue, fireReminder, addMed, setTheme, getTheme };
