/* ============================================================
   آیکون‌های خطی SVG — یک ست یکدست، بدون وابستگی بیرونی
   استفاده: icon('heart', 20)
   ============================================================ */

const PATHS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.75 20v-5.5h4.5V20"/>',
  stethoscope: '<path d="M5 3v5a4 4 0 0 0 8 0V3"/><path d="M3.5 3h3M11.5 3h3"/><path d="M9 12v2.5a4.5 4.5 0 0 0 9 0V13"/><circle cx="18" cy="10.5" r="2.2"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h3v3H8z" fill="currentColor" stroke="none" opacity=".9"/>',
  "calendar-check": '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m8.5 15 2.4 2.4L15.8 13"/>',
  heart: '<path d="M12 20s-7.5-4.5-7.5-9.4A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7.5 2.6C19.5 15.5 12 20 12 20Z"/>',
  "heart-pulse": '<path d="M12 20s-7.5-4.5-7.5-9.4A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7.5 2.6C19.5 15.5 12 20 12 20Z"/><path d="M7.6 12.2h2l1.2-2 1.7 4 1.2-2h2.7"/>',
  "folder-heart": '<path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h3.2l1.8 2H18a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 18 19H6a2.5 2.5 0 0 1-2.5-2.5z"/><path d="M12 16.4s-2.9-1.7-2.9-3.4a1.55 1.55 0 0 1 2.9-.75 1.55 1.55 0 0 1 2.9.75c0 1.7-2.9 3.4-2.9 3.4Z"/>',
  pill: '<rect x="2.6" y="8.4" width="18.8" height="7.2" rx="3.6" transform="rotate(-45 12 12)"/><path d="M9.1 9.1 14.9 14.9"/>',
  "shield-check": '<path d="M12 3.5 19.5 6v5.6c0 4.3-3.1 7.4-7.5 8.9-4.4-1.5-7.5-4.6-7.5-8.9V6z"/><path d="m8.8 11.8 2.3 2.3 4.3-4.3"/>',
  user: '<circle cx="12" cy="8.5" r="3.7"/><path d="M4.8 20c.7-3.7 3.6-5.8 7.2-5.8s6.5 2.1 7.2 5.8"/>',
  bell: '<path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.5 5.5 1.5 5.5H5S6.5 14 6.5 10Z"/><path d="M10.2 19a2 2 0 0 0 3.6 0"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.4 15.4 4.1 4.1"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.1"/><circle cx="9" cy="17" r="2.1"/>',
  chevron_left: '<path d="m14 5-7 7 7 7"/>',
  chevron_right: '<path d="m10 5 7 7-7 7"/>',
  chevron_down: '<path d="m5 9.5 7 7 7-7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12.5 4.6 4.6L19 7.5"/>',
  "check-circle": '<circle cx="12" cy="12" r="8.6"/><path d="m8.4 12.2 2.5 2.5 4.7-4.7"/>',
  clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.5V12l3.2 2"/>',
  "map-pin": '<path d="M12 21s6.5-5.4 6.5-10.2A6.5 6.5 0 0 0 5.5 10.8C5.5 15.6 12 21 12 21Z"/><circle cx="12" cy="10.6" r="2.4"/>',
  phone: '<path d="M6.4 3.6h3l1.5 3.8-2 1.4a11 11 0 0 0 5.3 5.3l1.4-2 3.8 1.5v3a2.6 2.6 0 0 1-2.9 2.6C10.5 18.4 5.6 13.5 4 6.5a2.6 2.6 0 0 1 2.4-2.9Z"/>',
  video: '<rect x="3" y="6" width="12.5" height="12" rx="3"/><path d="m15.5 12 5.5-3.4v6.8L15.5 12Z"/>',
  message: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5v-3.5A2.5 2.5 0 0 1 4 13.5z"/><path d="M8.5 9h7M8.5 12.5h4.5"/>',
  file: '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h6L19 8.4v11A1.6 1.6 0 0 1 17.4 21H7.5A1.5 1.5 0 0 1 6 19.5z"/><path d="M13.3 3v5.5H19"/><path d="M9 13h6M9 16.5h4"/>',
  flask: '<path d="M9.5 3.5v5L4.8 18a2 2 0 0 0 1.8 3h10.8a2 2 0 0 0 1.8-3l-4.7-9.5v-5"/><path d="M8 3.5h8M6.8 14.5h10.4"/>',
  activity: '<path d="M3 12.5h3.5l2-5.5 3.5 11 2.6-7 1.7 3.5H21"/>',
  droplet: '<path d="M12 3.5s6 6.2 6 10a6 6 0 0 1-12 0c0-3.8 6-10 6-10Z"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
  star: '<path d="m12 3.8 2.6 5.3 5.9.85-4.3 4.15 1 5.85L12 17.1l-5.2 2.8 1-5.85L3.5 9.95l5.9-.85z"/>',
  grid: '<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2.4"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="2.4"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="2.4"/><rect x="13" y="13" width="7.5" height="7.5" rx="2.4"/>',
  clipboard: '<rect x="5" y="4.5" width="14" height="16" rx="2.6"/><path d="M9 4.5V3h6v1.5"/><path d="M8.5 10h7M8.5 13.5h7M8.5 17h4"/>',
  settings: '<circle cx="12" cy="12" r="3.1"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>',
  logout: '<path d="M14 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H14"/><path d="M12 8.5 15.5 12 12 15.5M15 12h6"/>',
  "arrow_left": '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  "arrow_right": '<path d="M5 12h14M13 6l6 6-6 6"/>',
  ambulance: '<path d="M2.8 16.5V9.5h10v7"/><path d="M12.8 11h4l3.4 3.4v2.1"/><circle cx="6.6" cy="17.8" r="1.9"/><circle cx="17" cy="17.8" r="1.9"/><path d="M7.8 11.2v3.4M6.1 12.9h3.4"/>',
  link: '<path d="M10 13.8a3.5 3.5 0 0 0 5 0l2.6-2.6a3.5 3.5 0 1 0-5-5L11.3 7.5"/><path d="M14 10.2a3.5 3.5 0 0 0-5 0l-2.6 2.6a3.5 3.5 0 1 0 5 5l1.3-1.3"/>',
  sparkle: '<path d="M12 3.5l1.9 4.9 4.9 1.9-4.9 1.9L12 17.1l-1.9-4.9L5.2 10.3l4.9-1.9z"/><path d="M18.5 16.2l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  info: '<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.2M12 8.2v.4"/>',
  alert: '<path d="M12 3.8 21 19H3z"/><path d="M12 9.5v4M12 16.3v.4"/>',
  repeat: '<path d="M4 11V9a3.5 3.5 0 0 1 3.5-3.5H19"/><path d="m16.5 2.8 2.7 2.7-2.7 2.7"/><path d="M20 13v2a3.5 3.5 0 0 1-3.5 3.5H5"/><path d="m7.5 21.2-2.7-2.7 2.7-2.7"/>',
  reward: '<path d="M8 3.5h8v4.2a4 4 0 0 1-8 0z"/><path d="M8 5H5.5a2.5 2.5 0 0 0 2.6 3.4M16 5h2.5A2.5 2.5 0 0 1 15.9 8.4"/><path d="M12 11.7v4M8.8 20.5h6.4l-.8-3.2H9.6z"/>',
  wallet: '<rect x="3.2" y="6" width="17.6" height="13" rx="3"/><path d="M3.2 10h17.6"/><circle cx="16.8" cy="14.6" r="1.3" fill="currentColor" stroke="none"/>',
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.2 5.2l1.9 1.9M16.9 16.9l1.9 1.9M18.8 5.2l-1.9 1.9M7.1 16.9l-1.9 1.9"/>',
  send: '<path d="M21 3 10.5 13.5"/><path d="M21 3l-6.6 18-3.9-7.5L3 9.6z"/>',
  mic: '<rect x="9" y="3" width="6" height="10.5" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6"/>',
  truck: '<path d="M2.8 17V7h10v10"/><path d="M12.8 10.5h4.4L21 14v3"/><circle cx="6.8" cy="18.2" r="1.9"/><circle cx="17" cy="18.2" r="1.9"/>',
};

export function icon(name, size = 20, extraClass = '') {
  const body = PATHS[name] || PATHS.info;
  return `<svg class="ic ${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"
    aria-hidden="true" focusable="false">${body}</svg>`;
}
