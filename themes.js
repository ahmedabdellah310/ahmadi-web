/* الأحمدي — الثيمات | «أحادي / Pure Slate» (MONOCHROME) هو الافتراضي دائمًا
   (في التطبيق وفي الموقع): زر الثيم يبدّل أثناء الجلسة فقط، وعند كل تحميل
   للصفحة أو دخول جديد يعود الموقع للأحادي تلقائيًا — لا يُحفظ أي اختيار.
   تحته نفس الـ 20 ثيم من التطبيق (ui/theme/Color.kt). النسخة الفاتحة مشتقة بنفس معادلة التطبيق
   AppColors.toLightScheme() — نفس الألوان، نفس الهوية، محايدات معكوسة. */
'use strict';

const ALAHMADY_THEMES = [
  { key: 'UPDATES', ar: 'موقع التحديثات', en: 'Updates Site', primary: '#FFFFFF', secondary: '#E9CB86', background: 'linear-gradient(180deg,#040A18 0,#071626 45%,#123F55 85%,#1F6B80 100%)', surface: '#0A1630', onPrimary: '#0B1B33', onBackground: '#FFFFFF', grayMuted: '#C7D3E4', success: '#E9CB86' },
  { key: 'EXPRESSIVE', ar: 'تعبيري', en: 'Expressive', primary: '#6366F1', secondary: '#F97316', background: '#0F0E17', surface: '#1E1B2E', onPrimary: '#FFFFFF', onBackground: '#F1F5F9', grayMuted: '#94A3B8', success: '#10B981' },
  { key: 'COSMIC', ar: 'كوني', en: 'Cosmic Noir', primary: '#FF3344', secondary: '#FFB300', background: '#0A0A0A', surface: '#161616', onPrimary: '#FFFFFF', onBackground: '#E5E5E5', grayMuted: '#6B6B6B', success: '#10B981' },
  { key: 'TEAL', ar: 'تركوازي', en: 'Midnight Teal', primary: '#06B6D4', secondary: '#F43F5E', background: '#051111', surface: '#0E2222', onPrimary: '#FFFFFF', onBackground: '#E2E8F0', grayMuted: '#64748B', success: '#10B981' },
  { key: 'ROSE', ar: 'وردي', en: 'Sunset Rose', primary: '#EC4899', secondary: '#FBBF24', background: '#0F0A0E', surface: '#21151E', onPrimary: '#FFFFFF', onBackground: '#E2E8F0', grayMuted: '#8E8A94', success: '#10B981' },
  { key: 'GOLDEN', ar: 'ذهبي', en: 'Golden Oasis', primary: '#D4AF37', secondary: '#F59E0B', background: '#0D0C06', surface: '#1E1C12', onPrimary: '#000000', onBackground: '#F3F4F6', grayMuted: '#9CA3AF', success: '#10B981' },
  { key: 'EMERALD', ar: 'زمردي', en: 'Ice Emerald', primary: '#10B981', secondary: '#34D399', background: '#050B08', surface: '#0D1C14', onPrimary: '#FFFFFF', onBackground: '#E6F4EA', grayMuted: '#81C784', success: '#2E7D32' },
  { key: 'OCEAN', ar: 'محيطي', en: 'Pacific Sea', primary: '#3B82F6', secondary: '#60A5FA', background: '#040814', surface: '#0D1730', onPrimary: '#FFFFFF', onBackground: '#E0F2FE', grayMuted: '#7DD3FC', success: '#34D399' },
  { key: 'AMETHYST', ar: 'جمشت', en: 'Velvet Amethyst', primary: '#8B5CF6', secondary: '#D8B4FE', background: '#0C0816', surface: '#1E1435', onPrimary: '#FFFFFF', onBackground: '#F3E8FF', grayMuted: '#C084FC', success: '#10B981' },
  { key: 'SUNFIRE', ar: 'شمسي', en: 'Solar Flare', primary: '#EF4444', secondary: '#F97316', background: '#0F0505', surface: '#261010', onPrimary: '#FFFFFF', onBackground: '#FEE2E2', grayMuted: '#FCA5A5', success: '#10B981' },
  { key: 'SAPPHIRE', ar: 'ياقوتي', en: 'Neon Sapphire', primary: '#2563EB', secondary: '#A5F3FC', background: '#02040A', surface: '#0E1428', onPrimary: '#FFFFFF', onBackground: '#E0F2FE', grayMuted: '#93C5FD', success: '#10B981' },
  { key: 'LAVENDER', ar: 'لافندر', en: 'Lavender Field', primary: '#A78BFA', secondary: '#F472B6', background: '#0B0810', surface: '#1A1326', onPrimary: '#000000', onBackground: '#F2EAFA', grayMuted: '#D6BCFA', success: '#34D399' },
  { key: 'MINT', ar: 'نعناعي', en: 'Polar Glacier', primary: '#06B6D4', secondary: '#99F6E4', background: '#02090B', surface: '#091D22', onPrimary: '#FFFFFF', onBackground: '#E0F7FA', grayMuted: '#26C6DA', success: '#00E676' },
  { key: 'FOREST', ar: 'غابة', en: 'Pine Evergreen', primary: '#4ADE80', secondary: '#FACC15', background: '#030A05', surface: '#0A1F0F', onPrimary: '#000000', onBackground: '#ECFDF5', grayMuted: '#6EE7B7', success: '#A7F3D0' },
  { key: 'BLOOD_MOON', ar: 'قمر الدم', en: 'Crimson Moon', primary: '#DC2626', secondary: '#9CA3AF', background: '#0A0202', surface: '#1B0B0B', onPrimary: '#FFFFFF', onBackground: '#FEE2E2', grayMuted: '#EF4444', success: '#10B981' },
  { key: 'MONOCHROME', ar: 'أحادي', en: 'Pure Slate', primary: '#E2E8F0', secondary: '#94A3B8', background: '#0B0C0E', surface: '#1A1C1F', onPrimary: '#000000', onBackground: '#F8FAFC', grayMuted: '#64748B', success: '#10B981' },
  { key: 'SAKURA', ar: 'ساكورا', en: 'Tokyo Sakura', primary: '#FBCFE8', secondary: '#FDA4AF', background: '#0C0709', surface: '#1F1216', onPrimary: '#000000', onBackground: '#FFF1F2', grayMuted: '#F472B6', success: '#10B981' },
  { key: 'NEBULA', ar: 'سديمي', en: 'Nebula Spark', primary: '#C084FC', secondary: '#818CF8', background: '#080512', surface: '#16102D', onPrimary: '#FFFFFF', onBackground: '#FAF5FF', grayMuted: '#A78BFA', success: '#34D399' },
  { key: 'DESERT', ar: 'صحراوي', en: 'Sahara Nomad', primary: '#F59E0B', secondary: '#D97706', background: '#0A0704', surface: '#1D140B', onPrimary: '#000000', onBackground: '#FEF3C7', grayMuted: '#FBBF24', success: '#10B981' },
  { key: 'AURORA', ar: 'الشفق المضيء', en: 'Boreal Lights', primary: '#2DD4BF', secondary: '#C084FC', background: '#030A09', surface: '#0C1F1C', onPrimary: '#000000', onBackground: '#F0FDFA', grayMuted: '#5EEAD4', success: '#10B981' },
  { key: 'BLACK_STONE', ar: 'الحجر الأسود', en: 'The Black Stone', primary: '#A3A3A3', secondary: '#6B7280', background: '#000000', surface: '#000000', onPrimary: '#000000', onBackground: '#A3A3A3', grayMuted: '#4B5563', success: '#10B981' },
];

const THEME_KEY = 'alahmady_theme';
const MODE_KEY = 'alahmady_mode'; // 'dark' | 'light'
const DEFAULT_THEME_KEY = 'MONOCHROME';

/* ---------- أدوات ألوان (نفس معادلات Color.kt) ---------- */
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}
function rgbToHex(r, g, b) {
  const p = n => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');
  return '#' + p(r) + p(g) + p(b);
}
function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = c => {
    c /= 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function blend(hexA, hexB, f) {
  const a = hexToRgb(hexA), b = hexToRgb(hexB);
  return rgbToHex(a.r + (b.r - a.r) * f, a.g + (b.g - a.g) * f, a.b + (b.b - a.b) * f);
}
function rgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
}
function rgbTriplet(hex) {
  const { r, g, b } = hexToRgb(hex);
  return r + ',' + g + ',' + b;
}
/* darkenForLightSurface: يغمّق اللون لحد ما إضاءته تبقى ≤ 0.28 */
function darkenForLight(hex) {
  let result = hex, guard = 0;
  while (luminance(result) > 0.28 && guard < 12) {
    result = blend(result, '#000000', 0.12);
    guard++;
  }
  return result;
}
/* toLightScheme() من Color.kt */
function toLightScheme(t) {
  const primary = darkenForLight(t.primary);
  const secondary = darkenForLight(t.secondary);
  const success = darkenForLight(t.success);
  return Object.assign({}, t, {
    primary, secondary, success,
    background: blend('#FFFFFF', t.primary, 0.05),
    surface: blend('#FFFFFF', t.primary, 0.02),
    onPrimary: luminance(primary) > 0.5 ? '#000000' : '#FFFFFF',
    onBackground: '#14161A',
    grayMuted: '#5B6472',
    isLight: true,
  });
}

/* ---------- تطبيق الثيم ---------- */
/* الافتراضي دائمًا الأحادي — أي ثيم محفوظ من قبل يُتجاهل عند التحميل،
   وأي اختيار أثناء الجلسة يعيش في متغيرات الجلسة فقط (لا localStorage)،
   فيرجع الموقع للأحادي مع كل تحديث للصفحة أو دخول جديد. */
let sessionTheme = DEFAULT_THEME_KEY;
let sessionMode = 'dark';
function currentThemeKey() { return sessionTheme; }
function currentMode() { return sessionMode; }
function findTheme(key) {
  return ALAHMADY_THEMES.find(t => t.key === key) || ALAHMADY_THEMES[0];
}

function applyTheme(key, mode) {
  const base = findTheme(key);
  sessionTheme = base.key;
  sessionMode = mode;
  /* ثيم موقع التحديثات داكن دائمًا (التدرج البحري لا يشتق منه فاتح). */
  if (base.key === 'UPDATES') mode = 'dark';
  const t = mode === 'light' ? toLightScheme(base) : base;
  const root = document.documentElement;
  root.setAttribute('data-theme', base.key);
  root.setAttribute('data-mode', mode);
  const s = root.style;
  s.setProperty('--primary', t.primary);
  s.setProperty('--secondary', t.secondary);
  s.setProperty('--bg', t.background);
  s.setProperty('--surface', t.surface);
  s.setProperty('--on-primary', t.onPrimary);
  s.setProperty('--text', t.onBackground);
  s.setProperty('--muted', t.grayMuted);
  s.setProperty('--success', t.success);
  s.setProperty('--ink-rgb', rgbTriplet(t.onBackground));
  s.setProperty('--primary-rgb', rgbTriplet(t.primary));
  /* توهجات الأورورا — نفس قيم LiquidGlass.kt */
  if (mode === 'light') {
    s.setProperty('--glow-p', rgba(t.primary, 0.13));
    s.setProperty('--glow-p2', rgba(t.primary, 0.05));
    s.setProperty('--glow-s', rgba(t.secondary, 0.11));
    s.setProperty('--glow-s2', rgba(t.secondary, 0.04));
    s.setProperty('--fog-1', 'rgba(255,255,255,0.7)');
    s.setProperty('--fog-2', 'rgba(255,255,255,0)');
    s.setProperty('--frost', 'rgba(255,255,255,0.42)');
    s.setProperty('--frost-strong', 'rgba(255,255,255,0.50)');
    s.setProperty('--shadow', 'rgba(15,23,42,0.18)');
    s.setProperty('--text-shadow', 'none');
  } else {
    s.setProperty('--glow-p', rgba(t.primary, 0.16));
    s.setProperty('--glow-p2', rgba(t.primary, 0.04));
    s.setProperty('--glow-s', rgba(t.secondary, 0.13));
    s.setProperty('--glow-s2', rgba(t.secondary, 0.03));
    s.setProperty('--fog-1', '#0E0B19');
    s.setProperty('--fog-2', '#040307');
    s.setProperty('--frost', 'rgba(10,22,48,0.34)');
    s.setProperty('--frost-strong', 'rgba(10,22,48,0.42)');
    s.setProperty('--shadow', 'rgba(0,0,0,0.34)');
    s.setProperty('--text-shadow', '0 2px 6px rgba(0,0,0,0.45)');
  }
  if (base.key === 'UPDATES') {
    /* بدون ضباب مركزي حتى يظهر التدرج البحري كاملًا. */
    s.setProperty('--fog-1', 'rgba(0,0,0,0)');
    s.setProperty('--fog-2', 'rgba(0,0,0,0)');
    s.setProperty('--text-shadow', 'none');
    s.setProperty('--shadow', 'rgba(0,0,0,0.25)');
  }
  s.setProperty('--rim', rgba(t.onBackground, 0.12));
  /* لا حفظ للثيم: كل تحميل جديد يبدأ بالأحادي (currentThemeKey دائمًا MONOCHROME). */
  document.dispatchEvent(new CustomEvent('alahmady-theme', { detail: { key: base.key, mode } }));
}

function setTheme(key) { applyTheme(key, currentMode()); markThemeUI(); }
function setMode(mode) { applyTheme(currentThemeKey(), mode); markThemeUI(); }

/* ---------- واجهة مبدّل الثيمات ---------- */
function markThemeUI() {
  const key = currentThemeKey(), mode = currentMode();
  document.querySelectorAll('.theme-item').forEach(el => {
    el.classList.toggle('active', el.dataset.theme === key);
  });
  const md = document.getElementById('modeDark'), ml = document.getElementById('modeLight');
  if (md) md.classList.toggle('active', mode === 'dark');
  if (ml) ml.classList.toggle('active', mode === 'light');
}

function buildThemePanel() {
  const list = document.getElementById('themeList');
  if (!list) return;
  list.innerHTML = ALAHMADY_THEMES.map(t =>
    '<button class="theme-item" data-theme="' + t.key + '">' +
      '<span class="theme-dots"><i style="background:' + t.primary + '"></i><i style="background:' + t.secondary + '"></i></span>' +
      '<span class="theme-name">' + t.ar + '</span>' +
      '<span class="theme-en">' + t.en + '</span>' +
    '</button>').join('');
  list.querySelectorAll('.theme-item').forEach(el => {
    el.addEventListener('click', () => setTheme(el.dataset.theme));
  });
  const md = document.getElementById('modeDark'), ml = document.getElementById('modeLight');
  if (md) md.addEventListener('click', () => setMode('dark'));
  if (ml) ml.addEventListener('click', () => setMode('light'));
  const btn = document.getElementById('themeBtn'), panel = document.getElementById('themePanel');
  if (btn && panel) {
    btn.addEventListener('click', (e) => { e.stopPropagation(); panel.classList.toggle('open'); });
    document.addEventListener('click', (e) => {
      if (!panel.contains(e.target) && e.target !== btn) panel.classList.remove('open');
    });
  }
  markThemeUI();
}

/* طبّق الأحادي فورًا (قبل رسم الصفحة) ثم ابنِ اللوحة عند جاهزية DOM */
applyTheme(DEFAULT_THEME_KEY, 'dark');
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', buildThemePanel);
} else {
  buildThemePanel();
}
