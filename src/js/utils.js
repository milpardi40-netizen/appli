/* ============================================================
   ابزارهای عمومی: امنیت رشته، ارقام فارسی، تقویم جلالی، ذخیره‌سازی
   ============================================================ */

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

/** تبدیل ارقام لاتین به فارسی */
export function fa(value) {
  return String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

/** جداکنندهٔ هزارگان + ارقام فارسی */
export function faNum(value) {
  return fa(Number(value).toLocaleString('en-US')).replace(/,/g, '٬');
}

/** فرار از HTML برای هر متنی که از کاربر می‌آید */
export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const PERSIAN_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
];
const WEEKDAYS_SHORT = ['یک', 'دو', 'سه', 'چهار', 'پنج', 'جمعه', 'شنبه'];
const WEEKDAYS_LONG = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];

/* --- تبدیل میلادی ↔ جلالی (الگوریتم استاندارد) --- */
function toJalali(gy, gm, gd) {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let jy = gy <= 1600 ? 0 : 979;
  gy -= gy <= 1600 ? 621 : 1600;
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) -
    80 +
    gd +
    g_d_m[gm - 1];
  jy += 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return { jy, jm, jd };
}

export function toGregorian(jy, jm, jd) {
  let gy = jy <= 979 ? 621 : 1600;
  jy -= jy <= 979 ? 0 : 979;
  let days =
    365 * jy +
    Math.floor(jy / 33) * 8 +
    Math.floor(((jy % 33) + 3) / 4) +
    78 +
    jd +
    (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  gy += 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let gd = days + 1;
  const leap = (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0;
  const sal_a = [0, 31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 0;
  for (gm = 1; gm <= 12; gm++) {
    if (gd <= sal_a[gm]) break;
    gd -= sal_a[gm];
  }
  return { gy, gm, gd };
}

const isJalaliLeap = (jy) => ((25 * jy + 11) % 33 < 8);

/** امروز به وقت تهران */
export function todayJalali() {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const [y, m, d] = fmt.format(new Date()).split('-').map(Number);
  return toJalali(y, m, d);
}

/** تاریخ کامل فارسی: «دوشنبه، ۲۳ آذر ۱۴۰۵» */
export function formatDate(jy, jm, jd, withWeekday = true) {
  const g = toGregorian(jy, jm, jd);
  const weekday = new Date(Date.UTC(g.gy, g.gm - 1, g.gd)).getUTCDay();
  const label = `${fa(jd)} ${PERSIAN_MONTHS[jm - 1]} ${fa(jy)}`;
  return withWeekday ? `${WEEKDAYS_LONG[weekday]}، ${label}` : label;
}

export function weekdayShort(jy, jm, jd) {
  const g = toGregorian(jy, jm, jd);
  return WEEKDAYS_SHORT[new Date(Date.UTC(g.gy, g.gm - 1, g.gd)).getUTCDay()];
}

export const monthName = (m) => PERSIAN_MONTHS[(m - 1 + 12) % 12];
export const monthLength = (jy, jm) => {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaliLeap(jy) ? 30 : 29;
};

/** جابه‌جایی ماه در تقویم جلالی */
export function shiftMonth(jy, jm, delta) {
  let m = jm + delta;
  let y = jy;
  if (m > 12) { m -= 12; y += 1; }
  if (m < 1) { m += 12; y -= 1; }
  return { jy: y, jm: m };
}

/** کلید تاریخ یکتا */
export const dateKey = (jy, jm, jd) => `${jy}-${jm}-${jd}`;

/** فاصلهٔ تاریخ نسبت به امروز، بر حسب روز */
export function daysFromToday(jy, jm, jd) {
  const t = todayJalali();
  const a = toGregorian(t.jy, t.jm, t.jd);
  const b = toGregorian(jy, jm, jd);
  return Math.round((Date.UTC(b.gy, b.gm - 1, b.gd) - Date.UTC(a.gy, a.gm - 1, a.gd)) / 86400000);
}

export function relativeDay(jy, jm, jd) {
  const diff = daysFromToday(jy, jm, jd);
  if (diff === 0) return 'امروز';
  if (diff === 1) return 'فردا';
  if (diff === -1) return 'دیروز';
  if (diff > 1 && diff <= 6) return `${fa(diff)} روز آینده`;
  return formatDate(jy, jm, jd, false);
}

/** ساعت زندهٔ نوار وضعیت (به وقت تهران) */
export function clockText() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tehran',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
  return fa(parts);
}

/* ---------- ذخیره‌سازی امن ---------- */
export const store = {
  read(key, fallback) {
    try {
      const raw = localStorage.getItem(`cura.${key}`);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(`cura.${key}`, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
  remove(key) {
    try { localStorage.removeItem(`cura.${key}`); } catch { /* بی‌اهمیت */ }
  },
};

/** شناسهٔ کوتاه یکتا */
export const uid = () => Math.random().toString(36).slice(2, 9);
