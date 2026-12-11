/* ============================================================
   دادهٔ نمونهٔ کورا‌هلث
   توجه: همهٔ داده‌ها تخیلی و تنها برای نمایش رابط کاربری است.
   ============================================================ */

export const user = {
  firstName: 'سارا',
  fullName: 'سارا محمدی',
  avatar: '/public/images/dr-maryam.jpg',
  mobile: '۰۹۱۲ ۱۲۳ ۴۵۶۷',
  bloodType: 'O+',
  birth: '۱۳۷۱',
  nationalId: '••••۴۵۶۷',
  insurance: 'تأمین اجتماعی — فعال',
  address: 'تهران، سعادت‌آباد، خیابان علامه شمالی، پلاک ۲۴',
  emergency: 'امیر محمدی — ۰۹۱۲ ۹۸۷ ۶۵۴۳',
};

export const specialties = [
  { id: 'all', label: 'همه' },
  { id: 'قلب و عروق', label: 'قلب و عروق' },
  { id: 'داخلی', label: 'داخلی' },
  { id: 'اطفال', label: 'اطفال' },
  { id: 'پوست و مو', label: 'پوست و مو' },
  { id: 'زنان', label: 'زنان' },
];

export const doctors = [
  {
    id: 'd1',
    name: 'دکتر محمد رضایی',
    specialty: 'قلب و عروق',
    title: 'متخصص داخلی قلب',
    image: '/public/images/dr-mohammad.jpg',
    rating: 4.8,
    reviews: 216,
    experience: 14,
    fee: 1200000,
    insurance: true,
    next: 'امروز',
    nextTime: '۱۷:۳۰',
    free: 7,
    room: 'بیمارستان آرمان — طبقهٔ ۳',
    about:
      'متخصص قلب و عروق با تمرکز بر پیشگیری، کنترل فشار خون و بیماری‌های عروق کرونر. عضو انجمن قلب ایران.',
  },
  {
    id: 'd2',
    name: 'دکتر مریم احمدی',
    specialty: 'داخلی',
    title: 'متخصص قلب و عروق',
    image: '/public/images/dr-maryam.jpg',
    rating: 4.9,
    reviews: 342,
    experience: 11,
    fee: 950000,
    insurance: true,
    next: 'امروز',
    nextTime: '۱۸:۰۰',
    free: 7,
    room: 'کلینیک کورا‌هلث — واحد ۲',
    about:
      'فوق تخصص اکوکاردیوگرافی و مراقبت از بیماران با نارسایی قلبی. پذیرش ویزیت حضوری و آنلاین.',
  },
  {
    id: 'd3',
    name: 'دکتر علی کریمی',
    specialty: 'اطفال',
    title: 'متخصص اطفال',
    image: '/public/images/dr-ali.jpg',
    rating: 4.7,
    reviews: 189,
    experience: 9,
    fee: 750000,
    insurance: true,
    next: 'فردا',
    nextTime: '۰۹:۳۰',
    free: 4,
    room: 'کلینیک کودکان مهر — طبقهٔ همکف',
    about:
      'پزشک کودکان، پیگیری رشد و واکسیناسیون، مشاورهٔ تغذیهٔ شیرخواران و کنترل آسم کودکان.',
  },
  {
    id: 'd4',
    name: 'دکتر نازنین فرهمند',
    specialty: 'پوست و مو',
    title: 'متخصص پوست و مو',
    image: '/public/images/dr-nazanin.jpg',
    rating: 4.9,
    reviews: 275,
    experience: 12,
    fee: 1100000,
    insurance: false,
    next: 'فردا',
    nextTime: '۱۲:۰۰',
    free: 5,
    room: 'کلینیک کورا‌هلث — واحد ۴',
    about: 'درمان آکنه، ریزش مو و مراقبت‌های زیبایی پوست با رویکرد حداقلی و مبتنی بر شواهد.',
  },
  {
    id: 'd5',
    name: 'دکتر آرمان نیک‌پی',
    specialty: 'داخلی',
    title: 'متخصص داخلی',
    image: '/public/images/dr-arman.jpg',
    rating: 4.6,
    reviews: 154,
    experience: 16,
    fee: 880000,
    insurance: true,
    next: '۳ روز آینده',
    nextTime: '۱۰:۰۰',
    free: 3,
    room: 'درمانگاه مهر — واحد گوارش',
    about: 'پیگیری بیماری‌های گوارشی، دیابت و چکاپ سالانهٔ بزرگسالان.',
  },
  {
    id: 'd6',
    name: 'دکتر لیلا صادقی',
    specialty: 'زنان',
    title: 'متخصص زنان و زایمان',
    image: '/public/images/dr-leila.jpg',
    rating: 4.8,
    reviews: 231,
    experience: 13,
    fee: 1050000,
    insurance: true,
    next: '۳ روز آینده',
    nextTime: '۱۶:۰۰',
    free: 6,
    room: 'بیمارستان آرمان — طبقهٔ ۲',
    about: 'مراقبت بارداری، مشاورهٔ ناباروری و بررسی‌های دوره‌ای سلامت زنان.',
  },
];

/** ساعت‌های آزاد هر پزشک، بر پایهٔ روز هفته */
export const slotPool = [
  '۰۹:۰۰', '۰۹:۳۰', '۱۰:۰۰', '۱۰:۳۰', '۱۱:۰۰', '۱۱:۳۰',
  '۱۲:۰۰', '۱۴:۰۰', '۱۴:۳۰', '۱۵:۰۰', '۱۵:۳۰', '۱۶:۰۰', '۱۶:۳۰', '۱۷:۰۰', '۱۷:۳۰', '۱۸:۰۰',
];

/** ساعت‌های پرشدهٔ نمونه (پایدار تا در نشست تغییر نکند) */
export function takenSlots(doctorId, key) {
  let seed = 0;
  const s = `${doctorId}-${key}`;
  for (let i = 0; i < s.length; i++) seed = (seed * 31 + s.charCodeAt(i)) % 9973;
  const taken = new Set();
  slotPool.forEach((slot, i) => {
    if ((seed >> (i % 12)) % 3 === 0 || (i + seed) % 5 === 0) taken.add(slot);
  });
  return taken;
}

export const visitTypes = [
  { id: 'in-person', label: 'حضوری', desc: 'ویزیت در مطب', icon: 'map-pin', delta: 0 },
  { id: 'video', label: 'ویدیویی', desc: 'از خانه', icon: 'video', delta: -200000 },
  { id: 'follow', label: 'پیگیری', desc: 'بیمار قبلی', icon: 'repeat', delta: -400000 },
];

/* عین اعداد موکاپ: ضربان ۷۲، قند ۹۶، خواب ۷٫۵ */
export const healthMetrics = [
  { id: 'heart', label: 'ضربان قلب', value: '۷۲', unit: 'bpm', icon: 'heart-pulse', tone: 'rose', progress: 0.72, note: 'طبیعی' },
  { id: 'sugar', label: 'قند خون', value: '۹۶', unit: 'mg/dL', icon: 'droplet', tone: 'aqua', progress: 0.6, note: 'در محدوده' },
  { id: 'sleep', label: 'کیفیت خواب', value: '۷٫۵', unit: 'ساعت', icon: 'moon', tone: 'indigo', progress: 0.83, note: 'خوب' },
];

export const visits = [
  {
    id: 'v1',
    doctorId: 'd1',
    type: 'in-person',
    date: { jy: 1405, jm: 9, jd: 14 },
    time: '۱۰:۳۰',
    status: 'confirmed',
    note: 'کنترل فشار خون و بررسی نتایج آزمایش',
  },
  {
    id: 'v2',
    doctorId: 'd2',
    type: 'video',
    date: { jy: 1405, jm: 9, jd: 21 },
    time: '۱۸:۰۰',
    status: 'pending',
    note: 'پیگیری داروی قلب',
  },
];

export const records = [
  {
    id: 'r1',
    kind: 'lab',
    title: 'آزمایش خون کامل (CBC)',
    date: { jy: 1405, jm: 8, jd: 22 },
    doctor: 'دکتر محمد رضایی',
    summary: 'هموگلوبین، گلبول سفید و پلاکت در محدودهٔ طبیعی.',
    status: 'normal',
  },
  {
    id: 'r2',
    kind: 'visit',
    title: 'ویزیت قلب و عروق',
    date: { jy: 1405, jm: 8, jd: 11 },
    doctor: 'دکتر مریم احمدی',
    summary: 'فشار خون کنترل‌شده؛ ادامهٔ دارو با دوز فعلی.',
    status: 'normal',
  },
  {
    id: 'r3',
    kind: 'imaging',
    title: 'اکوکاردیوگرافی',
    date: { jy: 1405, jm: 7, jd: 3 },
    doctor: 'دکتر محمد رضایی',
    summary: 'کسر تخلیه ۵۸٪؛ بدون تغییر معنادار نسبت به بررسی قبلی.',
    status: 'normal',
  },
  {
    id: 'r4',
    kind: 'lab',
    title: 'قند خون ناشتا (FBS)',
    date: { jy: 1405, jm: 6, jd: 28 },
    doctor: 'آزمایشگاه مهر',
    summary: '۹۸ mg/dL — در محدودهٔ طبیعی.',
    status: 'normal',
  },
];

export const medicines = [
  {
    id: 'm1',
    name: 'قرص آتورواستاتین ۲۰',
    dose: '۱ قرص',
    time: '۲۲:۰۰',
    repeat: 'هر روز',
    duration: '۹۰ روز',
    instruction: 'پس از شام همراه با آب',
    remaining: 24,
  },
  {
    id: 'm2',
    name: 'قرص لوزارتان ۲۵',
    dose: '۱ قرص',
    time: '۰۸:۰۰',
    repeat: 'هر روز',
    duration: '۳۰ روز',
    instruction: 'صبح، ناشتا یا پس از صبحانه',
    remaining: 6,
  },
  {
    id: 'm3',
    name: 'ویتامین D ۵۰۰۰۰',
    dose: '۱ کپسول',
    time: '۱۲:۰۰',
    repeat: 'هفته‌ای یک‌بار',
    duration: '۸ هفته',
    instruction: 'همراه با غذا',
    remaining: 3,
  },
];

export const services = [
  { id: 'doctors', label: 'پزشکان', desc: 'جست‌وجو و رزرو نوبت', icon: 'stethoscope', tone: 'teal' },
  { id: 'records', label: 'پروندهٔ سلامت', desc: 'آزمایش و سوابق', icon: 'folder-heart', tone: 'aqua' },
  { id: 'medicines', label: 'داروها', desc: 'یادآور مصرف', icon: 'pill', tone: 'warn' },
  { id: 'labs', label: 'آزمایش در محل', desc: 'نمونه‌گیری در خانه', icon: 'flask', tone: 'indigo' },
  { id: 'home-nurse', label: 'پرستاری در منزل', desc: 'مراقبت در خانه', icon: 'shield-check', tone: 'rose' },
  { id: 'consult', label: 'مشاورهٔ آنلاین', desc: 'گفت‌وگو با پزشک', icon: 'message', tone: 'teal' },
  { id: 'pharmacy', label: 'دارویار', desc: 'ارسال دارو', icon: 'truck', tone: 'aqua' },
  { id: 'emergency', label: 'اورژانس', desc: 'تماس فوری ۱۱۵', icon: 'ambulance', tone: 'danger' },
];

export const notifications = [
  { id: 'n1', title: 'یادآور دارو', body: 'قرص لوزارتان — ساعت ۰۸:۰۰', time: '۲ ساعت پیش', icon: 'pill', unread: true },
  { id: 'n2', title: 'نوبت تأیید شد', body: 'دکتر محمد رضایی — شنبه ۱۴ آذر، ۱۰:۳۰', time: 'دیروز', icon: 'calendar-check', unread: true },
  { id: 'n3', title: 'نتیجهٔ آزمایش', body: 'آزمایش خون کامل آمادهٔ مشاهده است', time: '۳ روز پیش', icon: 'flask', unread: false },
];

export const faq = [
  { q: 'چطور می‌توانم نوبتم را لغو کنم؟', a: 'از بخش «نوبت‌ها» روی نوبت موردنظر بزنید و گزینهٔ لغو را انتخاب کنید. لغو تا ۶ ساعت قبل بدون هزینه است.' },
  { q: 'هزینهٔ ویزیت آنلاین چقدر است؟', a: 'ویزیت ویدیویی نسبت به حضوری حدود ۲۰۰ هزار تومان کمتر است و در صفحهٔ رزرو، قبل از تأیید نمایش داده می‌شود.' },
  { q: 'آیا بیمه پذیرفته می‌شود؟', a: 'بیمهٔ تأمین اجتماعی و تکمیلی برای پزشکان دارای نشان «بیمه» فعال است.' },
];
