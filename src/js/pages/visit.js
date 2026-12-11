/* ============================================================
   ویزیت برخط: اتاق ویدیو و گفت‌وگو با پزشک
   ============================================================ */

import { icon } from '../icons.js';
import { esc, fa, store } from '../utils.js';
import { emptyState, notice } from '../components.js';
import { doctors } from '../data.js';
import { getVisits, state, emit } from '../state.js';

/* ---------- وضعیت تماس ---------- */
export function callState() {
  return { camera: true, mic: true, speaker: false, connected: false, seconds: 0, ...store.read('call', {}) };
}
export function setCallState(patch) {
  const next = { ...callState(), ...patch };
  store.write('call', next);
  return next;
}

function mmss(total) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${fa(String(m).padStart(2, '0'))}:${fa(String(s).padStart(2, '0'))}`;
}

/* ---------- اتاق ویدیو ---------- */
export function videoRoomPage({ id }) {
  const visit = getVisits().find((v) => v.id === id) || getVisits()[0];
  const doctor = visit ? doctors.find((d) => d.id === visit.doctorId) || doctors[0] : doctors[0];
  const call = callState();

  return `
    <div class="video-room">
      <img class="video-room__doctor" src="${doctor.image}" alt="${esc(doctor.name)}">
      <div class="video-room__scrim"></div>

      <div class="video-room__top">
        <span class="video-room__pill"><span class="video-room__live"></span> زنده</span>
        <span class="video-room__pill" id="callTimer">${call.connected ? mmss(call.seconds) : 'در انتظار پزشک…'}</span>
      </div>

      <div class="video-room__name">
        <b>${esc(doctor.name)}</b>
        <small>${esc(doctor.title)}</small>
      </div>

      <div class="video-room__selfie">
        <img src="/public/images/dr-maryam.jpg" alt="تصویر دوربین شما">
      </div>

      ${call.connected ? '' : `<p class="video-hint">اتصال امن برقرار است. با شروع ویزیت، گفت‌وگو نیز فعال می‌شود.</p>`}

      <div class="video-room__bottom">
        <button class="call-btn ${call.mic ? '' : 'is-off'}" data-call="mic" aria-pressed="${call.mic}" aria-label="میکروفن">
          ${icon(call.mic ? 'phone' : 'phone', 19)}
        </button>
        <button class="call-btn ${call.camera ? '' : 'is-off'}" data-call="camera" aria-pressed="${call.camera}" aria-label="دوربین">
          ${icon('video', 19)}
        </button>
        <button class="call-btn ${call.speaker ? 'is-off' : ''}" data-call="speaker" aria-pressed="${call.speaker}" aria-label="بلندگو">
          ${icon('activity', 19)}
        </button>
        <button class="call-btn call-btn--end" data-call="end" aria-label="پایان تماس">${icon('phone', 19)}</button>
      </div>
    </div>

    <div style="display:grid;gap:8px;margin-top:12px">
      ${call.connected
        ? `<button class="btn btn--block" data-action="open-chat" data-id="${visit?.id || ''}">${icon('message', 18)} گفت‌وگو با پزشک</button>
           <button class="btn btn--ghost btn--block" data-action="end-call" data-id="${visit?.id || ''}">${icon('phone', 17)} پایان ویزیت و ثبت خلاصه</button>`
        : `<button class="btn btn--block" data-action="join-call">${icon('video', 18)} شروع ویزیت</button>
           <button class="btn btn--ghost btn--block" data-action="open-chat" data-id="${visit?.id || ''}">${icon('message', 17)} ارسال پیام پیش از ویزیت</button>`}
    </div>

    ${notice('این اتاق نمایشی است: دوربین، میکروفن و اتصال واقعی برقرار نمی‌شود. در ویزیت واقعی از سرویس ویدیو با احراز هویت پزشک استفاده کنید.', 'info')}
  `;
}

/* ---------- گفت‌وگو ---------- */
const GREETING = [
  'سلام، وقت‌تان بخیر. پرونده و نتایج آزمایش شما را دیدم.',
  'لطفاً بفرمایید در این مدت چه علائمی داشته‌اید؟',
];

function keyFor(visitId) {
  return `chat.${visitId || 'default'}`;
}

export function getMessages(visitId) {
  const saved = store.read(keyFor(visitId), null);
  if (saved) return saved;
  const doctor = doctorOf(visitId);
  const base = GREETING.map((text, i) => ({
    id: `seed${i}`,
    who: 'doctor',
    text,
    at: nowLabel(-12 + i * 6),
    doctorName: doctor.name,
  }));
  return base;
}

function saveMessages(visitId, list) {
  store.write(keyFor(visitId), list);
}

function doctorOf(visitId) {
  const visit = getVisits().find((v) => v.id === visitId);
  return visit ? doctors.find((d) => d.id === visit.doctorId) || doctors[0] : doctors[0];
}

function nowLabel(offsetMinutes = 0) {
  const d = new Date(Date.now() + offsetMinutes * 60000);
  const h = d.getHours() % 12 === 0 ? 12 : d.getHours() % 12;
  return `${fa(h)}:${fa(String(d.getMinutes()).padStart(2, '0'))}`;
}

const REPLIES = [
  'متوجه شدم. این علائم معمولاً جای نگرانی ندارد، اما بهتر است فشار خون را روزی دو بار ثبت کنید.',
  'ممنون از توضیح‌تان. داروی فعلی را ادامه دهید و اگر تا سه روز بهتر نشد، حضوری مراجعه کنید.',
  'نتایج آزمایش شما در محدودهٔ طبیعی است. مصرف مایعات و استراحت کافی را فراموش نکنید.',
  'در صورت تنگی نفس، درد قفسهٔ سینه یا سرگیجهٔ شدید، فوراً با اورژانس ۱۱۵ تماس بگیرید.',
  'دستور تمدید نسخه را ثبت کردم؛ در بخش «داروها» قابل مشاهده است.',
];

const QUICK_REPLIES = ['سلام، وقت‌تان بخیر', 'علائم من ادامه دارد', 'نتیجهٔ آزمایش را دیدید؟', 'تاریخ نوبت را تغییر دهم'];

export function chatPage({ id }) {
  const visit = id ? getVisits().find((v) => v.id === id) : getVisits()[0];
  const doctor = doctorOf(visit?.id);
  const list = getMessages(visit?.id);
  const typing = state.chatTyping;

  return `
    <div class="chat-screen">
      <div class="inline" style="gap:10px;padding:10px 12px;background:var(--surface);border:1px solid var(--line);border-radius:var(--r-md);margin-top:12px">
        <img src="${doctor.image}" alt="" style="width:38px;height:38px;border-radius:50%;object-fit:cover;object-position:center 20%">
        <div style="flex:1;min-width:0">
          <b style="font-size:13px;display:block">${esc(doctor.name)}</b>
          <small class="tiny" style="color:var(--ok)">${icon('check-circle', 12)} پاسخ‌گویی فعال</small>
        </div>
        <button class="icon-btn icon-btn--filled" data-action="open-video" data-id="${visit?.id || ''}" aria-label="تماس ویدیویی">${icon('video', 19)}</button>
      </div>

      <div class="chat-thread" id="chatThread" role="log" aria-live="polite">
        <span class="chat-system">گفت‌وگو در بستر امن کورا‌هلث · نمایشی</span>
        ${list
          .map(
            (m) => `<div class="bubble ${m.who === 'me' ? 'bubble--me' : 'bubble--doctor'}">
              ${m.who === 'doctor' ? `<span class="bubble__who">${esc(m.doctorName || doctor.name)}</span>` : ''}
              ${esc(m.text)}
              <time>${esc(m.at)}${m.who === 'me' ? ` ${icon('check', 10)}` : ''}</time>
            </div>`
          )
          .join('')}
        ${typing ? `<div class="bubble bubble--doctor"><span class="typing"><i></i><i></i><i></i></span></div>` : ''}
      </div>

      <div class="chat-quick">
        ${QUICK_REPLIES.map((q) => `<button data-quick="${esc(q)}">${esc(q)}</button>`).join('')}
      </div>

      <form class="chat-composer" id="chatForm" autocomplete="off">
        <textarea id="chatInput" rows="1" placeholder="پیام خود را بنویسید…" aria-label="متن پیام"></textarea>
        <button class="send" type="submit" aria-label="ارسال">${icon('arrow_left', 20)}</button>
      </form>
      <p class="tiny muted" style="text-align:center;padding-bottom:6px">در شرایط اورژانسی با ۱۱۵ تماس بگیرید — این گفت‌وگو جایگزین ویزیت پزشک نیست.</p>
    </div>
  `;
}

/** ارسال پیام کاربر + پاسخ نمایشی پزشک */
export function sendMessage(text) {
  const value = String(text || '').trim();
  if (!value) return false;
  const visit = getVisits()[0];
  const visitId = state.currentVisitId || visit?.id;
  const list = getMessages(visitId);
  const doctor = doctorOf(visitId);
  list.push({ id: `m${Date.now()}`, who: 'me', text: value, at: nowLabel() });
  saveMessages(visitId, list);
  state.chatTyping = true;
  emit();

  setTimeout(() => {
    const reply = REPLIES[Math.floor(Math.random() * REPLIES.length)];
    const current = getMessages(visitId);
    current.push({ id: `d${Date.now()}`, who: 'doctor', text: reply, at: nowLabel(), doctorName: doctor.name });
    saveMessages(visitId, current);
    state.chatTyping = false;
    emit();
    if (state.screen?.name === 'chat') {
      const thread = document.getElementById('chatThread');
      if (thread && thread.scrollIntoView) {
        try { thread.scrollIntoView({ block: 'end' }); } catch { /* بی‌اهمیت */ }
      }
    }
  }, 1200);

  return true;
}

export function clearChat(visitId) {
  store.remove(keyFor(visitId));
  emit();
}

/* ---------- خلاصهٔ ویزیت ---------- */
export function visitSummaryPage({ id, seconds = 0 }) {
  const visit = getVisits().find((v) => v.id === id) || getVisits()[0];
  const doctor = visit ? doctors.find((d) => d.id === visit.doctorId) || doctors[0] : doctors[0];
  const duration = Math.max(60, Number(seconds) || 0);
  return `
    <div style="margin-top:14px">
      <div class="card" style="display:grid;justify-items:center;gap:8px;text-align:center">
        <div style="width:64px;height:64px;border-radius:50%;background:var(--ok-soft);color:var(--ok);display:grid;place-items:center">
          ${icon('check-circle', 34)}
        </div>
        <b style="font-size:16px">ویزیت به پایان رسید</b>
        <small class="tiny muted">مدت تماس: ${mmss(duration)} · ${esc(doctor.name)}</small>
      </div>

      <div class="card" style="margin-top:10px">
        <b style="font-size:12px">خلاصهٔ ویزیت</b>
        <div class="timeline" style="margin-top:10px">
          <div class="timeline__item is-done"><b>شرح حال</b><small>علائم خفیف و پایدار؛ بدون علامت هشدار.</small></div>
          <div class="timeline__item is-done"><b>توصیه</b><small>ادامهٔ داروی فعلی و ثبت فشار خون روزی دو بار.</small></div>
          <div class="timeline__item is-current"><b>پیگیری</b><small>در صورت تداوم علائم، ویزیت حضوری تا ۳ روز آینده.</small></div>
        </div>
      </div>

      <div class="card card--flat" style="margin-top:10px">
        <div class="summary">
          <div class="summary__row"><span>پزشک</span><b>${esc(doctor.name)}</b></div>
          <div class="summary__row"><span>نوع ویزیت</span><b>ویدیویی</b></div>
          <div class="summary__row"><span>گزارش</span><b>در پروندهٔ سلامت ذخیره شد</b></div>
        </div>
      </div>

      ${notice('این خلاصه نمایشی است و گزارش پزشکی معتبر محسوب نمی‌شود.')}

      <div class="stack" style="margin-top:14px">
        <button class="btn btn--block" data-action="goto-records">${icon('folder-heart', 17)} مشاهدهٔ پروندهٔ سلامت</button>
        <button class="btn btn--ghost btn--block" data-action="goto-home">بازگشت به خانه</button>
      </div>
    </div>`;
}
