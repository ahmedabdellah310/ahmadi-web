/* الأحمدي — موقع ويب | منطق الموقع */
'use strict';

/* ---------- أدوات ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const toArDigits = (s) => String(s).replace(/[0-9]/g, d => AR_DIGITS[d]);
function fmt12(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const ap = h >= 12 ? 'م' : 'ص';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return h12 + ':' + String(m).padStart(2, '0') + ' ' + ap;
}
function todayStr(d) {
  const p = n => String(n).padStart(2, '0');
  return p(d.getDate()) + '-' + p(d.getMonth() + 1) + '-' + d.getFullYear();
}
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* ---------- المدن (دمياط افتراضي + 10 مدن مصرية) ---------- */
const CITIES = [
  { ar: 'دمياط', en: 'Damietta', lat: 31.4165, lon: 31.8133 },
  { ar: 'القاهرة', en: 'Cairo', lat: 30.0444, lon: 31.2357 },
  { ar: 'الإسكندرية', en: 'Alexandria', lat: 31.2001, lon: 29.9187 },
  { ar: 'الجيزة', en: 'Giza', lat: 30.0131, lon: 31.2089 },
  { ar: 'المنصورة', en: 'Mansoura', lat: 31.0409, lon: 31.3785 },
  { ar: 'طنطا', en: 'Tanta', lat: 30.7865, lon: 31.0004 },
  { ar: 'الزقازيق', en: 'Zagazig', lat: 30.5877, lon: 31.5020 },
  { ar: 'بورسعيد', en: 'Port Said', lat: 31.2653, lon: 32.3019 },
  { ar: 'السويس', en: 'Suez', lat: 30.0566, lon: 32.5263 },
  { ar: 'الإسماعيلية', en: 'Ismailia', lat: 30.5965, lon: 32.2715 },
];
const PRAYERS = [
  { key: 'Fajr', ar: 'الفجر', icon: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4 6.8 6.8 0 0 0 20 13.5z"/></svg>' },
  { key: 'Sunrise', ar: 'الشروق', icon: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 14a4 4 0 0 1 8 0"/><path d="M12 6V3M10 5l2-2 2 2"/><path d="M3 18h18M3 21.5h18"/></svg>' },
  { key: 'Dhuhr', ar: 'الظهر', icon: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>' },
  { key: 'Asr', ar: 'العصر', icon: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="9" r="3.2"/><path d="M10 2.5v1.5M3.5 9H5M5 4.5l1 1M15 4.5l-1 1"/><path d="M9.5 20h8.5a3 3 0 0 0 .6-5.9A4 4 0 0 0 11 15.6 2.5 2.5 0 0 0 9.5 20z"/></svg>' },
  { key: 'Maghrib', ar: 'المغرب', icon: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10a4 4 0 0 0 8 0"/><path d="M12 3v3M10 4l2 2 2-2"/><path d="M3 15h18M3 18.5h18"/></svg>' },
  { key: 'Isha', ar: 'العشاء', icon: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4 6.8 6.8 0 0 0 20 13.5z"/></svg>' },
];
const PRAYER_AR = Object.fromEntries(PRAYERS.map(p => [p.key, p.ar]));

/* ---------- التنقل ---------- */
function showPage(id) {
  $$('.page').forEach(p => p.classList.toggle('active', p.id === id));
  $$('#mainNav a').forEach(a => a.classList.toggle('active', a.dataset.nav === id));
  $('#mainNav').classList.remove('open');
  window.scrollTo({ top: 0 });
}
function route() {
  const id = (location.hash || '#home').replace('#', '') || 'home';
  const known = ['home', 'quran', 'adhkar', 'hadith', 'qibla', 'tasbih', 'cards'];
  showPage(known.includes(id) ? id : 'home');
  if (id === 'qibla') qiblaEnsure();
  if (id === 'cards') drawCard();
}
window.addEventListener('hashchange', route);
$('#navToggle').addEventListener('click', () => $('#mainNav').classList.toggle('open'));

/* ---------- مواقيت الصلاة (AlAdhan API — الطريقة المصرية 5، بالإحداثيات) ---------- */
/* الموقع: محافظة ← مركز ← قرية من data/egypt_governorates.json (ملف واحد مشترك:
   27 محافظة، 364 مركزًا/قسمًا، 4623 قرية — من ويكيبيديا العربية، تعداد 2017).
   المواقيت تُجلب بإحداثيات المكان (AlAdhan /v1/timings/{date}?latitude&longitude&method=5)
   لأن أسماء القرى العربية لا يقبلها timingsByCity؛ الإحداثيات تأتي — بالترتيب —
   من GPS (الأدق)، أو من ترميز المكان عبر Nominatim، أو من عاصمة المحافظة كبديل. */
const TIMES_CACHE_KEY = 'alahmady_times_v1';
const LOC_KEY = 'alahmady_location_v1';
const GEOCODE_KEY = 'alahmady_geocode_v1';
const CITY_KEY = 'alahmady_city'; // قديم: فهرس المدينة قبل منتقي المحافظات (للهجرة فقط)
let prayerData = null; // {label, lat, lon, today, tomorrow, dates, datesTomorrow}
let nextPrayer = null; // {key, at:Date}
let egyptData = null; // {governorates:[{name, centers:[{name, villages:[...]}]}]}

/* إحداثيات عواصم المحافظات الـ27 (بديل عند تعذّر الترميز الدقيق) */
const GOV_CAPITALS = {
  'القاهرة': [30.0444, 31.2357], 'الجيزة': [30.0131, 31.2089],
  'القليوبية': [30.4660, 31.1848], 'الإسكندرية': [31.2001, 29.9187],
  'البحيرة': [31.0341, 30.4682], 'مطروح': [31.3543, 27.2373],
  'الدقهلية': [31.0409, 31.3785], 'دمياط': [31.4165, 31.8133],
  'كفر الشيخ': [31.1107, 30.9388], 'الغربية': [30.7865, 31.0004],
  'المنوفية': [30.5595, 31.0106], 'الشرقية': [30.5877, 31.5020],
  'الإسماعيلية': [30.5965, 32.2715], 'بورسعيد': [31.2653, 32.3019],
  'السويس': [30.0566, 32.5263], 'الفيوم': [29.3084, 30.8428],
  'بني سويف': [29.0661, 31.0994], 'المنيا': [28.1099, 30.7503],
  'أسيوط': [27.1809, 31.1837], 'سوهاج': [26.5560, 31.6948],
  'قنا': [26.1551, 32.7160], 'الأقصر': [25.6872, 32.6396],
  'أسوان': [24.0889, 32.8998], 'البحر الأحمر': [27.2579, 33.8116],
  'الوادي الجديد': [25.4514, 30.5460], 'شمال سيناء': [31.1319, 33.7984],
  'جنوب سيناء': [28.2415, 33.6224],
};
/* ترحيل اختيار المدينة القديم (10 مدن) إلى محافظة/مركز */
const OLD_CITY_TO_GOV = ['دمياط', 'القاهرة', 'الإسكندرية', 'الجيزة', 'الدقهلية', 'الغربية', 'الشرقية', 'بورسعيد', 'السويس', 'الإسماعيلية'];
const OLD_CITY_TO_CENTER = ['دمياط', null, null, 'الجيزة', 'المنصورة', 'طنطا', 'الزقازيق', null, null, null];

function capitalCoords(gov) {
  const c = GOV_CAPITALS[gov] || GOV_CAPITALS['دمياط'];
  return { lat: c[0], lon: c[1] };
}
function locationLabel(loc) {
  if (!loc) return 'دمياط';
  const parts = [];
  if (loc.village) parts.push(loc.village);
  if (loc.center && loc.center !== loc.gov) parts.push(loc.center);
  parts.push(loc.gov);
  return parts.join('، ');
}
function saveLocation() {
  try { localStorage.setItem(LOC_KEY, JSON.stringify(location)); } catch (_) { /* تجاهل */ }
}
function loadSavedLocation() {
  try {
    const raw = localStorage.getItem(LOC_KEY);
    if (raw) {
      const l = JSON.parse(raw);
      if (l && l.gov && typeof l.lat === 'number' && typeof l.lon === 'number') return l;
    }
  } catch (_) { /* تجاهل */ }
  // ترحيل من اختيار المدينة القديم، وإلا الافتراضي: مركز دمياط (بدون قرية)
  let gov = 'دمياط', center = 'دمياط';
  try {
    const old = parseInt(localStorage.getItem(CITY_KEY) || '', 10);
    if (OLD_CITY_TO_GOV[old]) { gov = OLD_CITY_TO_GOV[old]; center = OLD_CITY_TO_CENTER[old] || null; }
  } catch (_) { /* تجاهل */ }
  const c = capitalCoords(gov);
  return { gov, center, village: null, lat: c.lat, lon: c.lon, source: 'capital' };
}
let location = loadSavedLocation();

/* ---------- تطبيع الأسماء العربية للمطابقة (إزالة التشكيل و«ال» والكلمات العامة) ---------- */
function normAr(s) {
  return String(s || '')
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/محافظة|محافطة|مركز|قسم|مدينة|قرية|حي/g, '')
    .replace(/[^ء-يa-z0-9]/gi, '');
}
function namesMatch(a, b) {
  const x = normAr(a), y = normAr(b);
  if (!x || !y || x.length < 2 || y.length < 2) return false;
  if (x === y) return true;
  // مطابقة جزئية فقط للكلمات الطويلة (≥4 أحرف بعد التطبيع) — حتى لا يطابق
  // حي قصير مثل «أول» قرية مثل «أولاد حمام» خطأً.
  if (Math.min(x.length, y.length) < 4) return false;
  return x.indexOf(y) !== -1 || y.indexOf(x) !== -1;
}
function findGov(name) {
  if (!egyptData || !name) return null;
  return egyptData.governorates.find(g => namesMatch(g.name, name)) || null;
}
function findCenter(govObj, name) {
  if (!govObj || !name) return null;
  return govObj.centers.find(c => namesMatch(c.name, name)) || null;
}
function findVillage(centerObj, name) {
  if (!centerObj || !name) return null;
  return centerObj.villages.find(v => namesMatch(v, name)) || null;
}
/* مطابقة عنوان Nominatim (state/county/city/village…) مع قاعدة البيانات */
function matchAddressToDataset(addr) {
  if (!addr || !egyptData) return {};
  const govObj = findGov(addr.state || addr.county || addr.city || '');
  if (!govObj) return {};
  const centerObj = findCenter(govObj, addr.county || addr.city || addr.town || addr.state_district || addr.suburb || '');
  const village = centerObj
    ? findVillage(centerObj, addr.village || addr.suburb || addr.neighbourhood || addr.town || addr.city || '')
    : null;
  return { gov: govObj.name, center: centerObj ? centerObj.name : null, village };
}

/* ---------- ترميز جغرافي عبر Nominatim (مجاني، بلا مفتاح) ---------- */
/* سياسة استخدام Nominatim: طلب واحد فقط عند كل اختيار/تحديد موقع من المستخدم،
   بلا طلبات جماعية وبلا حلقات — والنتيجة تُحفظ محليًا فلا يتكرر الطلب لنفس المكان. */
function readGeocodeCache() {
  try { return JSON.parse(localStorage.getItem(GEOCODE_KEY) || '{}') || {}; } catch (_) { return {}; }
}
function writeGeocodeCache(m) {
  try { localStorage.setItem(GEOCODE_KEY, JSON.stringify(m)); } catch (_) { /* تجاهل */ }
}
async function geocodePlace(label, query) {
  const cache = readGeocodeCache();
  if (cache[label]) return cache[label];
  const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=ar&q=' +
    encodeURIComponent(query);
  const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
  if (!res.ok) throw new Error('Nominatim HTTP ' + res.status);
  const arr = await res.json();
  if (!arr || !arr.length) throw new Error('لا نتيجة');
  const c = { lat: parseFloat(arr[0].lat), lon: parseFloat(arr[0].lon) };
  if (isFinite(c.lat) && isFinite(c.lon)) {
    cache[label] = c; writeGeocodeCache(cache);
    return c;
  }
  throw new Error('لا نتيجة');
}
async function reverseGeocode(lat, lon) {
  const url = 'https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=' + lat +
    '&lon=' + lon + '&zoom=18&accept-language=ar';
  const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
  if (!res.ok) throw new Error('Nominatim HTTP ' + res.status);
  const j = await res.json();
  return j.address || {};
}
/* ترميز المكان المحدد حاليًا في الخلفية؛ يحدّث الإحداثيات ويعيد تحميل المواقيت
   فقط إذا كان الاختيار ما زال هو نفسه (حتى لا يطغى طلب قديم على اختيار أحدث). */
let geocodeToken = 0;
function refineCoordsInBackground() {
  const token = ++geocodeToken;
  const loc = location;
  const label = locationLabel(loc);
  const query = loc.village
    ? loc.village + '، ' + loc.center + '، ' + loc.gov + '، مصر'
    : (loc.center ? loc.center + '، ' + loc.gov + '، مصر' : loc.gov + '، مصر');
  geocodePlace(label, query).then(c => {
    if (token !== geocodeToken || locationLabel(location) !== label) return;
    location = Object.assign({}, location, { lat: c.lat, lon: c.lon, source: 'geocode' });
    saveLocation();
    loadTimes(true);
  }).catch(() => { /* يبقى البديل (عاصمة المحافظة أو GPS) كما هو */ });
}

function setLocStatus(msg) {
  const el = $('#locStatus');
  if (el) el.textContent = msg || '';
}

/* ---------- منتقي الموقع: محافظة ← مركز ← قرية ---------- */
function fillGovSelect() {
  const sel = $('#govSelect');
  sel.innerHTML = egyptData.governorates.map(g => `<option value="${esc(g.name)}">${esc(g.name)}</option>`).join('');
}
function fillCenterSelect() {
  const sel = $('#centerSelect');
  const govObj = egyptData.governorates.find(g => g.name === location.gov);
  const centers = govObj ? govObj.centers : [];
  sel.innerHTML = centers.map(c => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join('');
  if (location.center && centers.some(c => c.name === location.center)) sel.value = location.center;
  else if (centers.length) { sel.value = centers[0].name; location.center = centers[0].name; }
}
function fillVillageSelect() {
  const sel = $('#villageSelect');
  const govObj = egyptData.governorates.find(g => g.name === location.gov);
  const centerObj = govObj ? govObj.centers.find(c => c.name === location.center) : null;
  const villages = centerObj ? centerObj.villages : [];
  if (!villages.length) {
    // مركز حضري/قسم بلا قرى (مثل أقسام القاهرة) أو مركز جديد لم تُسرد قراه بعد —
    // المركز نفسه هو المكان، ولا خطوة قرية.
    sel.innerHTML = '<option value="">لا توجد قرى مسجلة لهذا المركز</option>';
    sel.disabled = true;
    location.village = null;
    return;
  }
  sel.disabled = false;
  sel.innerHTML = '<option value="">اختر القرية… (اختياري)</option>' +
    villages.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
  sel.value = (location.village && villages.includes(location.village)) ? location.village : '';
}
/* مزامنة القوائم الثلاث مع كائن الموقع الحالي (بعد تحميل البيانات أو تحديد GPS) */
function syncPickerToLocation() {
  if (!egyptData) return;
  if (!egyptData.governorates.some(g => g.name === location.gov)) {
    location.gov = 'دمياط'; location.center = 'دمياط'; location.village = null;
    const c = capitalCoords(location.gov); location.lat = c.lat; location.lon = c.lon; location.source = 'capital';
  }
  fillGovSelect();
  $('#govSelect').value = location.gov;
  fillCenterSelect();
  fillVillageSelect();
}
function applyManualSelection() {
  const gov = $('#govSelect').value;
  const center = $('#centerSelect').value;
  const village = $('#villageSelect').disabled ? null : ($('#villageSelect').value || null);
  const cap = capitalCoords(gov);
  location = { gov, center, village, lat: cap.lat, lon: cap.lon, source: 'capital' };
  saveLocation();
  loadTimes(true);
  refineCoordsInBackground();
}

async function locationPickerInit() {
  // قائمة القبلة ما زالت بقائمة المدن العشر القديمة (بإحداثياتها) — لم تتغير.
  const q = $('#qiblaCity');
  q.innerHTML = CITIES.map((c, i) => `<option value="${i}">${c.ar}</option>`).join('');
  q.addEventListener('change', () => qiblaFromCity(parseInt(q.value, 10)));
  $('#refreshTimes').addEventListener('click', () => loadTimes(true));
  $('#locateBtn').addEventListener('click', locatePrecise);
  $('#govSelect').addEventListener('change', () => {
    location.gov = $('#govSelect').value;
    location.center = null; location.village = null;
    fillCenterSelect();
    fillVillageSelect();
    applyManualSelection();
  });
  $('#centerSelect').addEventListener('change', () => {
    fillVillageSelect();
    applyManualSelection();
  });
  $('#villageSelect').addEventListener('change', applyManualSelection);
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch('data/egypt_governorates.json', { signal: ctrl.signal });
    clearTimeout(t);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    egyptData = await res.json();
    if (!egyptData.governorates || !egyptData.governorates.length) throw new Error('بيانات فارغة');
  } catch (e) {
    setLocStatus('تعذّر تحميل قائمة المحافظات — المواقيت حسب ' + locationLabel(location) + ' (الافتراضي).');
  }
  if (egyptData) {
    // ترحيل قديم: مركز محفوظ غير موجود في البيانات (اسم قديم) → أول مركز بالمحافظة
    const govObj = egyptData.governorates.find(g => g.name === location.gov);
    if (govObj && location.center && !govObj.centers.some(c => c.name === location.center)) {
      location.center = govObj.centers.length ? govObj.centers[0].name : null;
      location.village = null;
      const cap = capitalCoords(location.gov); location.lat = cap.lat; location.lon = cap.lon; location.source = 'capital';
      saveLocation();
    }
    syncPickerToLocation();
    setLocStatus('موقعك: ' + locationLabel(location) + ' — اضغط «حدد موقعي بدقة» لاستخدام GPS، أو اختر من القوائم.');
  }
  loadTimes(true);
}

/* ---------- تحديد الموقع بدقة: GPS + ترميز عكسي عبر Nominatim ---------- */
let locating = false;
function locatePrecise() {
  if (locating) return;
  if (!navigator.geolocation) {
    setLocStatus('المتصفح لا يدعم تحديد الموقع — اختر محافظتك يدويًا من القوائم.');
    return;
  }
  locating = true;
  setLocStatus('جارٍ تحديد موقعك بدقة…');
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude, lon = pos.coords.longitude;
    try {
      const addr = await reverseGeocode(lat, lon);
      const m = matchAddressToDataset(addr);
      if (m.gov) {
        const govObj = egyptData ? egyptData.governorates.find(g => g.name === m.gov) : null;
        const center = m.center || (govObj && govObj.centers.length ? govObj.centers[0].name : null);
        location = { gov: m.gov, center, village: m.village || null, lat, lon, source: 'gps' };
        saveLocation();
        syncPickerToLocation();
        loadTimes(true);
        setLocStatus('تم تحديد موقعك: ' + locationLabel(location) + ' — المواقيت حسب إحداثياتك الدقيقة.');
      } else {
        // تعرّفنا على الإحداثيات لا على الاسم: المواقيت دقيقة من GPS، والاختيار اليدوي يبقى.
        location = Object.assign({}, location, { lat, lon, source: 'gps' });
        saveLocation();
        loadTimes(true);
        setLocStatus('تم تحديد إحداثيات موقعك، لكن لم نتعرف على اسم القرية/المركز — المواقيت حسب موقعك الحالي، ويمكنك اختيار المكان يدويًا من القوائم.');
      }
    } catch (e) {
      location = Object.assign({}, location, { lat, lon, source: 'gps' });
      saveLocation();
      loadTimes(true);
      setLocStatus('تم تحديد موقعك، لكن تعذّر معرفة اسم المكان — المواقيت حسب إحداثياتك.');
    }
    locating = false;
  }, (err) => {
    locating = false;
    setLocStatus(err && err.code === 1
      ? 'لم تسمح بالوصول لموقعك — اختر محافظتك يدويًا من القوائم.'
      : 'تعذّر الوصول لموقعك — تأكد من إذن الموقع أو اختر يدويًا من القوائم.');
  }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
}

async function fetchTimingsByCoords(lat, lon, dateStr) {
  const url = 'https://api.aladhan.com/v1/timings/' + dateStr +
    '?latitude=' + lat.toFixed(4) + '&longitude=' + lon.toFixed(4) + '&method=5';
  const res = await fetch(url);
  if (!res.ok) throw new Error('تعذّر الوصول لخدمة المواقيت (HTTP ' + res.status + ')');
  const j = await res.json();
  if (j.code !== 200 || !j.data || !j.data.timings) throw new Error('رد غير صالح من خدمة المواقيت');
  return j.data;
}

function timingsToDates(timings, baseDate) {
  const out = {};
  for (const p of PRAYERS) {
    const t = (timings[p.key] || '00:00').slice(0, 5);
    const [h, m] = t.split(':').map(Number);
    const d = new Date(baseDate);
    d.setHours(h, m, 0, 0);
    out[p.key] = d;
  }
  return out;
}

async function loadTimes(force) {
  const label = locationLabel(location);
  const lat = location.lat, lon = location.lon;
  const errBox = $('#timesError');
  const cachedNote = $('#timesCachedNote');
  errBox.classList.add('hidden');
  cachedNote.classList.add('hidden');
  $('#dateLine').textContent = label + ' — جارٍ تحميل المواقيت…';
  const today = new Date();
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  try {
    const [d0, d1] = await Promise.all([
      fetchTimingsByCoords(lat, lon, todayStr(today)),
      fetchTimingsByCoords(lat, lon, todayStr(tomorrow)),
    ]);
    prayerData = {
      label, lat, lon, today: d0, tomorrow: d1,
      dates: Object.assign(timingsToDates(d0.timings, today), {}),
      datesTomorrow: timingsToDates(d1.timings, tomorrow),
    };
    localStorage.setItem(TIMES_CACHE_KEY, JSON.stringify({
      loc: label, lat: +lat.toFixed(4), lon: +lon.toFixed(4),
      savedAt: Date.now(), today: d0, tomorrow: d1,
    }));
    renderTimes();
  } catch (e) {
    // Fallback: last cached timings for this same place (same label + coords)
    try {
      const raw = localStorage.getItem(TIMES_CACHE_KEY);
      if (raw) {
        const c = JSON.parse(raw);
        if (c.loc === label && c.lat === +lat.toFixed(4) && c.lon === +lon.toFixed(4) && c.today && c.tomorrow) {
          prayerData = {
            label, lat, lon, today: c.today, tomorrow: c.tomorrow,
            dates: timingsToDates(c.today.timings, today),
            datesTomorrow: timingsToDates(c.tomorrow.timings, tomorrow),
          };
          renderTimes();
          cachedNote.classList.remove('hidden');
          return;
        }
      }
    } catch (_) { /* ignore, show error below */ }
    errBox.textContent = 'تعذّر تحميل مواقيت الصلاة — تحقق من الاتصال بالإنترنت ثم اضغط «تحديث المواقيت». (' + (e.message || e) + ')';
    errBox.classList.remove('hidden');
    $('#dateLine').textContent = label + ' — المواقيت غير متاحة حاليًا';
  }
}


function renderTimes() {
  const d = prayerData;
  const h = d.today.date.hijri;
  const g = d.today.date.gregorian;
  $('#dateLine').textContent = d.label + ' • ' + h.weekday.ar + ' ' + h.day + ' ' + h.month.ar + ' ' + h.year + 'هـ • ' +
    g.day + ' ' + g.month.en + ' ' + g.year + 'م';
  const grid = $('#prayerGrid');
  grid.innerHTML = PRAYERS.map(p => {
    const t = (d.today.timings[p.key] || '').slice(0, 5);
    return `<div class="prayer-card" data-prayer="${p.key}">
      <span class="p-icon">${p.icon}</span>
      <div class="p-name">${p.ar}</div>
      <div class="p-time">${fmt12(t)}</div>
    </div>`;
  }).join('');
  computeNext();
}

function computeNext() {
  if (!prayerData) return;
  const now = new Date();
  const order = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  for (const k of order) {
    if (prayerData.dates[k] > now) { nextPrayer = { key: k, at: prayerData.dates[k] }; break; }
  }
  if (!nextPrayer) nextPrayer = { key: 'Fajr', at: prayerData.datesTomorrow.Fajr, tomorrow: true };
  $$('.prayer-card').forEach(el => el.classList.toggle('next', el.dataset.prayer === nextPrayer.key));
  $('#nextPrayerName').textContent = 'الصلاة التالية: ' + PRAYER_AR[nextPrayer.key] + (nextPrayer.tomorrow ? ' (غدًا)' : '');
  $('#nextPrayerNote').textContent = 'يتبقى على أذان ' + PRAYER_AR[nextPrayer.key] +
    (nextPrayer.key === 'Sunrise' ? ' (انتهاء وقت الفجر)' : '');
}

setInterval(() => {
  if (!nextPrayer) return;
  let diff = Math.max(0, nextPrayer.at - Date.now());
  const h = Math.floor(diff / 3600000); diff -= h * 3600000;
  const m = Math.floor(diff / 60000); diff -= m * 60000;
  const s = Math.floor(diff / 1000);
  $('#nextPrayerCount').textContent =
    String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  if (nextPrayer.at - Date.now() <= 0) computeNext();
}, 1000);

/* ---------- المصحف (صفحات كما في التطبيق — MushafPageView.kt + buildSlots) ---------- */
/* بيانات الصفحات من سورس التطبيق نفسه: data/mushaf_lines.json (سطر لكل صفحة،
   كل سطر قائمة مقاطع [سورة، آية، أول كلمة، آخر كلمة]) + data/pages.json
   (أول صفحة لكل آية) + data/mushaf_marks.json (علامات الربع ۞ والسجدة ۩).
   قواعد العرض منسوخة من التطبيق: سطر فارغ قبل أول آية في سورة = عنوان السورة
   ثم البسملة (إلا الفاتحة والتوبة)؛ سطور فارغة في آخر الصفحة = عنوان السورة
   التي تفتتح الصفحة التالية؛ علامة نهاية الآية ﴿رقم﴾ بعد آخر كلمة فيها؛
   الصفحتان 1 و2 ثمانية أسطر متمركزة بخط أكبر؛ باقي الصفحات 15 سطرًا مبرّرًا. */
let quranData = null;
let mushafLines = null;
let mushafPages = null;
let mushafMarks = null;
let currentSurah = null;
let currentPage = 1;
let audioEl = null;
let pageAudioOn = false;

const BASMALA_TEXT = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
const JUZ_STARTS = [1, 22, 42, 62, 82, 102, 121, 142, 162, 182, 201, 222, 242, 262, 282, 302, 322, 342, 362, 382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582];
const MUSHAF_PAGE_KEY = 'alahmady_mushaf_page';
function juzOf(page) {
  let j = 1;
  for (let i = 0; i < JUZ_STARTS.length; i++) if (page >= JUZ_STARTS[i]) j = i + 1;
  return j;
}
/* تنظيف نص الآية مثل MushafSource.words في التطبيق: حذف الزخارف والأرقام الأخيرة */
function cleanWords(text) {
  return text
    .replace(/[\{\}\(\)\[\]﴿﴾۝۞۩\u06DD\u06DE\uFD3E\uFD3F]/g, '')
    .replace(/[\s\d٠-٩\u200E\u200F\u200C]+$/, '')
    .trim().split(/\s+/).filter(Boolean);
}
function wordsOf(surah, ayah) {
  const s = quranData.find(x => x.id === surah);
  if (!s) return [];
  const v = s.verses.find(x => x.id === ayah);
  return v ? cleanWords(v.text) : [];
}

async function loadQuranData() {
  if (quranData) return quranData;
  const res = await fetch('data/quran.json');
  if (!res.ok) throw new Error('تعذّر تحميل نص القرآن');
  quranData = await res.json();
  return quranData;
}
async function loadMushafData() {
  if (mushafLines) return;
  const [l, p, m] = await Promise.all([
    fetch('data/mushaf_lines.json').then(r => { if (!r.ok) throw new Error('mushaf_lines'); return r.json(); }),
    fetch('data/pages.json').then(r => { if (!r.ok) throw new Error('pages'); return r.json(); }),
    fetch('data/mushaf_marks.json').then(r => { if (!r.ok) throw new Error('mushaf_marks'); return r.json(); }),
  ]);
  mushafLines = l; mushafPages = p; mushafMarks = m;
}

async function renderSurahList() {
  const list = $('#surahList');
  try {
    const data = await loadQuranData();
    list.innerHTML = data.map(s => `<button class="surah-item" data-surah="${s.id}">
      <span class="s-num">${toArDigits(s.id)}</span>
      <span class="s-name">${esc(s.name)}</span>
      <span class="s-meta">${s.total_verses} آية • ${s.type === 'meccan' ? 'مكية' : 'مدنية'}</span>
    </button>`).join('');
    $$('.surah-item', list).forEach(b => b.addEventListener('click', () => openSurah(parseInt(b.dataset.surah, 10))));
    updateResumeBtn();
  } catch (e) {
    list.innerHTML = '<p class="error-box">تعذّر تحميل فهرس السور. (' + esc(e.message || e) + ')</p>';
  }
}

function updateResumeBtn() {
  const btn = $('#resumePageBtn');
  let saved = 0;
  try { saved = parseInt(localStorage.getItem(MUSHAF_PAGE_KEY) || '0', 10) || 0; } catch (_) { /* تجاهل */ }
  if (saved >= 1 && saved <= 604) {
    btn.classList.remove('hidden');
    btn.textContent = 'متابعة القراءة — صفحة ' + toArDigits(saved);
  } else {
    btn.classList.add('hidden');
  }
}
$('#resumePageBtn').addEventListener('click', () => {
  let saved = 1;
  try { saved = parseInt(localStorage.getItem(MUSHAF_PAGE_KEY) || '1', 10) || 1; } catch (_) { /* تجاهل */ }
  openMushafPage(Math.min(604, Math.max(1, saved)));
});

$('#surahSearch').addEventListener('input', (e) => {
  const q = e.target.value.trim();
  $$('.surah-item').forEach(b => {
    b.style.display = !q || b.textContent.includes(q) ? '' : 'none';
  });
});

function ayahAudioUrl(surah, ayah) {
  const p = n => String(n).padStart(3, '0');
  return 'https://everyayah.com/data/Alafasy_128kbps/' + p(surah) + p(ayah) + '.mp3';
}
function stopAudio() {
  pageAudioOn = false;
  if (audioEl) { audioEl.pause(); audioEl = null; }
  $$('.m-word.playing').forEach(a => a.classList.remove('playing'));
  const pb = $('#surahPlayBtn'); if (pb) pb.disabled = !currentSurah;
}
$('#surahStopBtn').addEventListener('click', stopAudio);
$('#pageStopBtn').addEventListener('click', stopAudio);

function playAyah(surah, ayah, onEnd) {
  stopAudio();
  pageAudioOn = true;
  audioEl = new Audio(ayahAudioUrl(surah, ayah));
  audioEl.play().catch(() => {});
  audioEl.addEventListener('ended', () => { if (onEnd) onEnd(); });
  return audioEl;
}

/* آيات الصفحة بالترتيب (لتشغيل الصفحة) */
function pageAyahs(page) {
  const lines = mushafLines[String(page)] || [];
  const seen = new Set(), out = [];
  for (const runs of lines) for (const r of runs) {
    const k = r[0] + '_' + r[1];
    if (!seen.has(k)) { seen.add(k); out.push({ s: r[0], a: r[1] }); }
  }
  return out;
}
function highlightAyah(s, a) {
  $$('.m-word.playing').forEach(x => x.classList.remove('playing'));
  $$('.m-word[data-s="' + s + '"][data-a="' + a + '"]').forEach(x => x.classList.add('playing'));
}
function playPageAudio() {
  const list = pageAyahs(currentPage);
  if (!list.length) return;
  stopAudio();
  pageAudioOn = true;
  let i = 0;
  const playNext = () => {
    if (!pageAudioOn) return;
    if (i >= list.length) { stopAudio(); return; }
    const it = list[i];
    highlightAyah(it.s, it.a);
    audioEl = new Audio(ayahAudioUrl(it.s, it.a));
    audioEl.play().catch(() => {});
    audioEl.addEventListener('ended', () => { i++; playNext(); });
    audioEl.addEventListener('error', () => { i++; playNext(); });
  };
  playNext();
}
$('#pagePlayBtn').addEventListener('click', playPageAudio);
$('#surahPlayBtn').addEventListener('click', () => { if (currentSurah) playPageAudio(); });

/* بناء خانات الصفحة — نفس منطق buildSlots في MushafPageView.kt */
function buildPageSlots(page) {
  const lines = mushafLines[String(page)] || [];
  const nextLines = mushafLines[String(page + 1)] || null;
  const nextFirstRun = nextLines ? (nextLines.find(l => l.length) || [null])[0] : null;
  const rubSet = new Set((mushafMarks.rub || []).map(x => x));
  const sajdaMap = {};
  (mushafMarks.sajda || []).forEach(e => { sajdaMap[e[0] + '_' + e[1]] = e[2]; });
  const lastNonEmpty = lines.reduce((acc, l, k) => l.length ? k : acc, -1);
  return lines.map((runs, i) => {
    if (runs.length) {
      const items = [];
      for (const r of runs) {
        const words = wordsOf(r[0], r[1]);
        const from = Math.max(0, Math.min(r[2], words.length));
        const until = Math.max(from, Math.min(r[3], words.length));
        if (from === 0 && until > 0 && rubSet.has(r[0] + ':' + r[1])) items.push({ kind: 'rub' });
        const sj = sajdaMap[r[0] + '_' + r[1]];
        for (let w = from; w < until; w++) {
          items.push({ kind: 'word', text: words[w], s: r[0], a: r[1], w });
          if (sj !== undefined && w === sj) items.push({ kind: 'sajda' });
        }
        if (until === words.length && words.length) items.push({ kind: 'marker', a: r[1], s: r[0] });
      }
      return items.length ? { type: 'line', items } : { type: 'blank' };
    }
    const j = lines.findIndex((l, k) => k > i && l.length);
    if (j !== -1) {
      const first = lines[j][0];
      const remaining = j - i;
      if (first[1] !== 1 || first[2] !== 0) return { type: 'blank' };
      if (first[0] === 1 || first[0] === 9) return remaining === 1 ? { type: 'header', surah: first[0] } : { type: 'blank' };
      if (remaining === 2) return { type: 'header', surah: first[0] };
      if (remaining === 1) return { type: 'basmala', surah: first[0] };
      return { type: 'blank' };
    }
    const firstTrailing = lastNonEmpty + 1;
    if (!nextFirstRun || nextFirstRun[1] !== 1 || nextFirstRun[2] !== 0) return { type: 'blank' };
    if (i === firstTrailing) return { type: 'header', surah: nextFirstRun[0] };
    if (i === firstTrailing + 1 && nextFirstRun[0] !== 1 && nextFirstRun[0] !== 9) return { type: 'basmala', surah: nextFirstRun[0] };
    return { type: 'blank' };
  });
}

function surahNameOf(id) {
  const s = quranData.find(x => x.id === id);
  return s ? s.name : '';
}
function firstSurahOfPage(page) {
  const lines = mushafLines[String(page)] || [];
  for (const runs of lines) if (runs.length) return runs[0][0];
  return 1;
}

function renderMushafPage(page) {
  const box = $('#mushafPage');
  const special = page <= 2;
  const slots = buildPageSlots(page);
  const firstSurah = firstSurahOfPage(page);
  box.className = 'mushaf-page' + (special ? ' special' : '') + (page % 2 === 1 ? ' odd' : ' even');
  let html = '<div class="m-head"><span class="m-head-r">سورة ' + esc(surahNameOf(firstSurah)) + '</span>' +
    '<span class="m-head-l">الجزء ' + toArDigits(juzOf(page)) + '</span></div>' +
    '<div class="m-frame"><div class="m-frame-in">';
  for (const slot of slots) {
    if (slot.type === 'blank') { html += '<div class="m-line blank"></div>'; continue; }
    if (slot.type === 'header') {
      html += '<div class="m-line header"><div class="m-surah-head"><div class="m-surah-art"></div><span class="m-surah-name">سورة ' + esc(surahNameOf(slot.surah)) + '</span></div></div>';
      continue;
    }
    if (slot.type === 'basmala') { html += '<div class="m-line basmala">' + BASMALA_TEXT + '</div>'; continue; }
    const short = slot.items.filter(it => it.kind === 'word').length <= 3;
    html += '<div class="m-line' + (special || short ? ' centre' : '') + '">';
    for (const it of slot.items) {
      if (it.kind === 'rub') html += '<span class="m-mark">۞</span> ';
      else if (it.kind === 'sajda') html += '<span class="m-mark">۩</span> ';
      else if (it.kind === 'marker') html += '<span class="m-ayah-end">﴿' + toArDigits(it.a) + '﴾</span> ';
      else html += '<span class="m-word" data-s="' + it.s + '" data-a="' + it.a + '" data-w="' + it.w + '">' + esc(it.text) + '</span> ';
    }
    html += '</div>';
  }
  html += '</div></div>' +
    '<div class="m-foot"><span class="m-rule"></span><span class="m-pagenum">' + toArDigits(page) + '</span><span class="m-rule"></span></div>';
  box.innerHTML = html;
  $$('.m-word', box).forEach(w => w.addEventListener('click', () => {
    const s = parseInt(w.dataset.s, 10), a = parseInt(w.dataset.a, 10);
    highlightAyah(s, a);
    playAyah(s, a, () => highlightAyah(0, 0));
  }));
  fitMushafPage();
  /* أعد القياس بعد تحميل خط المصحف — القياس الأول قد يتم بخط بديل أعرض فيُبقي السطور القصيرة مبرّرة */
  if (document.fonts && document.fonts.ready) {
    const pg = page;
    document.fonts.ready.then(() => { if (currentPage === pg) fitMushafPage(); });
  }
  const input = $('#pageInput');
  if (input) input.value = page;
  try { localStorage.setItem(MUSHAF_PAGE_KEY, String(page)); } catch (_) { /* تجاهل */ }
  updateResumeBtn();
}

/* حجم خط واحد للصفحة كلها — يصغّر حتى يدخل أطول سطر، مثل التطبيق */
function fitMushafPage() {
  const box = $('#mushafPage');
  const frame = $('.m-frame-in', box);
  if (!frame) return;
  const special = currentPage <= 2;
  const avail = frame.clientWidth;
  if (!avail) return;
  let size = special ? 30 : 26;
  if (window.innerWidth <= 480) size = special ? 24 : 21;
  box.style.setProperty('--m-font', size + 'px');
  let guard = 0;
  while (guard++ < 12) {
    let widest = 0;
    $$('.m-line', frame).forEach(ln => {
      if (ln.classList.contains('blank') || ln.classList.contains('header')) return;
      widest = Math.max(widest, ln.scrollWidth);
    });
    if (widest <= avail || size <= 13) break;
    size = Math.max(13, Math.floor(size * avail / widest));
    box.style.setProperty('--m-font', size + 'px');
  }
  $$('.m-line', frame).forEach(ln => {
    if (ln.classList.contains('blank') || ln.classList.contains('header') || ln.classList.contains('basmala')) return;
    if (ln.classList.contains('centre') && special) return;
    /* السطر القصير (< 70% من عرض الصفحة) يُمركز مثل التطبيق — يُقاس عرضه
       الطبيعي كلمة كلمة + أقل فراغ 0.12em بين الكلمات (معادلة التطبيق)،
       لأن التبرير يجعل scrollWidth = عرض الحاوية فلا يصلح للقياس. */
    const meas = document.createElement('span');
    meas.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font-family:var(--font-quran);font-size:var(--m-font);';
    let natural = 0;
    const kids = Array.from(ln.children);
    kids.forEach((k, idx) => {
      meas.textContent = k.textContent;
      frame.appendChild(meas);
      natural += meas.offsetWidth;
      meas.remove();
      if (idx < kids.length - 1) natural += size * 0.12;
    });
    ln.classList.toggle('centre', natural < avail * 0.70);
  });
}

function openMushafPage(page) {
  page = Math.min(604, Math.max(1, page));
  currentPage = page;
  stopAudio();
  showPage('quran');
  renderMushafPage(page);
  const s = quranData.find(x => x.id === firstSurahOfPage(page));
  if (s) {
    currentSurah = s;
    $('#readerTitle').textContent = 'سورة ' + s.name;
    $('#readerMeta').textContent = s.total_verses + ' آية • ' + (s.type === 'meccan' ? 'مكية' : 'مدنية');
  }
  $('#surahList').classList.add('hidden');
  $('#reader').classList.remove('hidden');
  $('#surahPlayBtn').disabled = false;
  window.scrollTo({ top: 0 });
}

async function openSurah(id) {
  await loadQuranData();
  await loadMushafData();
  const firstPage = mushafPages[id + '_1'] || 1;
  openMushafPage(firstPage);
}

$('#readerBack').addEventListener('click', () => {
  stopAudio();
  currentSurah = null;
  $('#reader').classList.add('hidden');
  $('#surahList').classList.remove('hidden');
  $('#surahPlayBtn').disabled = true;
  updateResumeBtn();
});
$('#pagePrev').addEventListener('click', () => { if (currentPage > 1) openMushafPage(currentPage - 1); });
$('#pageNext').addEventListener('click', () => { if (currentPage < 604) openMushafPage(currentPage + 1); });
$('#pageInput').addEventListener('change', (e) => {
  const v = parseInt(e.target.value, 10);
  if (v >= 1 && v <= 604) openMushafPage(v);
  else e.target.value = currentPage;
});
/* السحب يمين/يسار للتنقل — التالي يسارًا (اتجاه قراءة المصحف) */
(function () {
  const wrap = $('#mushafWrap');
  let x0 = null, y0 = null;
  wrap.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }
  }, { passive: true });
  wrap.addEventListener('touchend', (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    const dy = e.changedTouches[0].clientY - y0;
    x0 = null; y0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0 && currentPage < 604) openMushafPage(currentPage + 1);
      else if (dx > 0 && currentPage > 1) openMushafPage(currentPage - 1);
    }
  }, { passive: true });
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { if (currentPage < 604) openMushafPage(currentPage + 1); }
    else if (e.key === 'ArrowRight') { if (currentPage > 1) openMushafPage(currentPage - 1); }
  });
  wrap.tabIndex = 0;
})();
let mushafResizeT = null;
window.addEventListener('resize', () => {
  clearTimeout(mushafResizeT);
  mushafResizeT = setTimeout(() => { if (!$('#reader').classList.contains('hidden')) fitMushafPage(); }, 150);
});

/* ---------- الأذكار (حصن المسلم — نفس ملف التطبيق data/adhkar.json) ---------- */
let adhkarData = null;
let adhkarFolder = null;

async function loadAdhkarData() {
  if (adhkarData) return adhkarData;
  const res = await fetch('data/adhkar.json');
  if (!res.ok) throw new Error('تعذّر تحميل الأذكار');
  adhkarData = await res.json();
  return adhkarData;
}

const FEATURED_FOLDERS = ['morning', 'evening', 'prayer', 'sleep', 'waking'];

async function renderAdhkarCats() {
  const box = $('#adhkarCats');
  try {
    const data = await loadAdhkarData();
    const byId = Object.fromEntries(data.folders.map(f => [f.id, f]));
    const featured = FEATURED_FOLDERS.map(id => byId[id]).filter(Boolean);
    const cats = data.categories || [];
    box.innerHTML =
      featured.map(f => `<button class="cat-card featured" data-folder="${f.id}">
        <h3><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5z"/></svg> ${esc(f.titleAr)}</h3><p>${esc(f.subtitleAr || '')} • ${f.items.length} ذكر</p></button>`).join('') +
      cats.map(c => `<button class="cat-card" data-cat="${c.id}">
        <h3><span class="cat-dot" style="background:#${c.color}"></span>${esc(c.titleAr)}</h3>
        <p>${esc(c.titleEn)}</p></button>`).join('');
    $$('.cat-card', box).forEach(b => b.addEventListener('click', () => {
      if (b.dataset.folder) openAdhkarFolder(b.dataset.folder);
      else openAdhkarCategory(b.dataset.cat);
    }));
  } catch (e) {
    box.innerHTML = '<p class="error-box">تعذّر تحميل الأذكار. (' + esc(e.message || e) + ')</p>';
  }
}

function openAdhkarCategory(catId) {
  const data = adhkarData;
  const folders = data.folders.filter(f => f.category === catId);
  const cat = (data.categories || []).find(c => c.id === catId);
  $('#adhkarCats').classList.add('hidden');
  $('#adhkarItems').classList.add('hidden');
  const list = $('#folderList');
  list.classList.remove('hidden');
  list.innerHTML = '<p style="grid-column:1/-1;color:var(--muted)">«' + esc(cat ? cat.titleAr : catId) + '» — اختر مجموعة:</p>' +
    folders.map(f => `<button class="folder-card" data-folder="${f.id}">
      <h3>${esc(f.titleAr)}</h3><p>${f.items.length} ذكر</p></button>`).join('');
  $$('.folder-card', list).forEach(b => b.addEventListener('click', () => openAdhkarFolder(b.dataset.folder)));
}

function openAdhkarFolder(folderId) {
  const f = adhkarData.folders.find(x => x.id === folderId);
  if (!f) return;
  adhkarFolder = f;
  $('#adhkarCats').classList.add('hidden');
  $('#folderList').classList.add('hidden');
  $('#adhkarItems').classList.remove('hidden');
  $('#adhkarTitle').textContent = f.titleAr;
  const box = $('#adhkarItemList');
  box.innerHTML = f.items.map(it => {
    const reps = parseInt(it.reps, 10) || 1;
    return `<div class="dhikr-item" data-dhikr="${it.id}">
      <div class="dhikr-text">${esc(it.textAr)}</div>
      ${it.sourceAr ? `<div class="dhikr-meta">المصدر: ${esc(it.sourceAr)}</div>` : ''}
      ${it.virtueAr ? `<div class="dhikr-virtue">الفضل: ${esc(it.virtueAr)}</div>` : ''}
      <div class="dhikr-count">
        <button data-reps="${reps}" data-left="${reps}">× ${toArDigits(reps)}</button>
        <span class="left">متبقّي: ${toArDigits(reps)} من ${toArDigits(reps)}</span>
      </div>
    </div>`;
  }).join('');
  $$('.dhikr-count button', box).forEach(btn => btn.addEventListener('click', () => {
    let left = parseInt(btn.dataset.left, 10) - 1;
    btn.dataset.left = String(Math.max(0, left));
    const total = parseInt(btn.dataset.reps, 10);
    const item = btn.closest('.dhikr-item');
    if (left <= 0) {
      btn.disabled = true;
      btn.textContent = '✓ تم';
      item.classList.add('done');
      $('.left', item).textContent = 'أُكمل الذكر';
    } else {
      btn.textContent = '× ' + toArDigits(left);
      $('.left', item).textContent = 'متبقّي: ' + toArDigits(left) + ' من ' + toArDigits(total);
    }
  }));
  window.scrollTo({ top: 0 });
}

$('#adhkarBack').addEventListener('click', () => {
  adhkarFolder = null;
  $('#adhkarItems').classList.add('hidden');
  $('#folderList').classList.add('hidden');
  $('#adhkarCats').classList.remove('hidden');
  renderAdhkarCats();
});
$('#adhkarSearch').addEventListener('input', (e) => {
  const q = e.target.value.trim();
  $$('.cat-card, .folder-card').forEach(b => {
    b.style.display = !q || b.textContent.includes(q) ? '' : 'none';
  });
  $$('.dhikr-item').forEach(el => {
    el.style.display = !q || el.textContent.includes(q) ? '' : 'none';
  });
});

/* ---------- الأحاديث (fawazahmed0/hadith-api — نصوص حقيقية) ---------- */
/* ملحوظة: لا يوجد ara-ahmad ولا رياض الصالحين في هذا المصدر — لا يُعرضان هنا. */
const HADITH_BOOKS = [
  { slug: 'bukhari', ar: 'صحيح البخاري', en: 'Sahih al-Bukhari', status: 'صحيح' },
  { slug: 'muslim', ar: 'صحيح مسلم', en: 'Sahih Muslim', status: 'صحيح' },
  { slug: 'abudawud', ar: 'سنن أبي داود', en: 'Sunan Abi Dawud', status: 'من كتب السنن' },
  { slug: 'tirmidhi', ar: 'جامع الترمذي', en: "Jami` at-Tirmidhi", status: 'من كتب السنن' },
  { slug: 'nasai', ar: 'سنن النسائي', en: "Sunan an-Nasa'i", status: 'من كتب السنن' },
  { slug: 'ibnmajah', ar: 'سنن ابن ماجه', en: 'Sunan Ibn Majah', status: 'من كتب السنن' },
  { slug: 'malik', ar: 'موطأ مالك', en: 'Muwatta Malik', status: 'من أوائل كتب الحديث' },
  { slug: 'nawawi', ar: 'الأربعون النووية', en: 'An-Nawawi 40', status: 'أحاديث مختارة' },
  { slug: 'qudsi', ar: 'الأحاديث القدسية', en: 'Qudsi Hadiths', status: 'أحاديث قدسية' },
  { slug: 'dehlawi', ar: 'مشكاة المصابيح', en: 'Mishkat al-Masabih', status: 'مجموعة مختارة' },
];
let hadithBook = null;
let hadithList = [];
let hadithShown = 0;
const HADITH_PAGE = 50;

function renderBookGrid() {
  $('#bookGrid').innerHTML = HADITH_BOOKS.map(b => `<button class="book-card" data-book="${b.slug}">
    <h3>${esc(b.ar)}</h3><p>${esc(b.en)} • ${esc(b.status)}</p></button>`).join('');
  $$('.book-card').forEach(el => el.addEventListener('click', () => openHadithBook(el.dataset.book)));
}

async function fetchHadithBook(slug) {
  const urls = [
    'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-' + slug + '.min.json',
    'https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-' + slug + '.min.json',
  ];
  let lastErr = null;
  for (const u of urls) {
    try {
      const res = await fetch(u);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('تعذّر تحميل الكتاب');
}

async function openHadithBook(slug) {
  const book = HADITH_BOOKS.find(b => b.slug === slug);
  if (!book) return;
  hadithBook = book;
  $('#bookGrid').classList.add('hidden');
  $('#hadithView').classList.remove('hidden');
  $('#hadithBookTitle').textContent = book.ar;
  $('#hadithCount').textContent = 'جارٍ التحميل…';
  $('#hadithList').innerHTML = '<p class="loading">جارٍ تحميل الكتاب…</p>';
  try {
    const data = await fetchHadithBook(slug);
    hadithList = data.hadiths || [];
    hadithShown = 0;
    const total = hadithList.length;
    $('#hadithCount').textContent = total.toLocaleString('ar-EG') + ' حديث • ' + book.status;
    renderHadithPage(true);
  } catch (e) {
    $('#hadithList').innerHTML = '<p class="error-box">تعذّر تحميل الكتاب — تحقق من الاتصال ثم أعد المحاولة. (' + esc(e.message || e) + ')</p>';
    $('#hadithCount').textContent = '';
  }
  window.scrollTo({ top: 0 });
}

function gradeHtml(h) {
  const grades = (h.grades || []).filter(g => g && g.grade);
  if (grades.length) {
    return '<span class="hadith-grade">الدرجة: ' + esc(grades.map(g => g.grade).join('، ')) + '</span>';
  }
  return '<span class="hadith-grade missing">الدرجة غير مذكورة في المصدر</span>';
}

function renderHadithPage(reset) {
  const list = $('#hadithList');
  const q = ($('#hadithSearch').value || '').trim();
  let items = hadithList;
  if (q) {
    items = hadithList.filter(h =>
      (h.text || '').includes(q) || String(h.hadithnumber || '').includes(q) || String(h.arabicnumber || '').includes(q));
  }
  if (reset) { hadithShown = 0; list.innerHTML = ''; }
  const slice = items.slice(hadithShown, hadithShown + HADITH_PAGE);
  hadithShown += slice.length;
  list.insertAdjacentHTML('beforeend', slice.map(h => `<div class="hadith-item">
    <div class="hadith-text">${esc(h.text || '')}</div>
    <div class="hadith-meta">حديث رقم ${toArDigits(h.hadithnumber || h.arabicnumber || '؟')} • ${gradeHtml(h)}</div>
  </div>`).join(''));
  const more = $('#hadithMore');
  if (more) more.remove();
  if (hadithShown < items.length) {
    list.insertAdjacentHTML('beforeend', '<button class="btn-ghost more-btn" id="hadithMore">عرض المزيد (' + toArDigits(items.length - hadithShown) + ' متبقّي)</button>');
    $('#hadithMore').addEventListener('click', () => renderHadithPage(false));
  } else if (!items.length) {
    list.innerHTML = '<p class="loading">لا توجد نتائج مطابقة.</p>';
  }
}

$('#hadithSearch').addEventListener('input', () => renderHadithPage(true));
$('#hadithBack').addEventListener('click', () => {
  hadithBook = null;
  $('#hadithView').classList.add('hidden');
  $('#bookGrid').classList.remove('hidden');
});

/* ---------- القبلة ---------- */
const KAABA = { lat: 21.4225, lon: 39.8262 };
let qiblaBearing = null;
let qiblaHeading = null;

function bearingToKaaba(lat, lon) {
  const rad = d => d * Math.PI / 180;
  const deg = r => r * 180 / Math.PI;
  const dLon = rad(KAABA.lon - lon);
  const y = Math.sin(dLon) * Math.cos(rad(KAABA.lat));
  const x = Math.cos(rad(lat)) * Math.sin(rad(KAABA.lat)) - Math.sin(rad(lat)) * Math.cos(rad(KAABA.lat)) * Math.cos(dLon);
  return (deg(Math.atan2(y, x)) + 360) % 360;
}

function qiblaUpdate() {
  if (qiblaBearing == null) return;
  $('#qiblaDeg').textContent = Math.round(qiblaBearing);
  const needle = $('#needle');
  const heading = qiblaHeading == null ? 0 : qiblaHeading;
  needle.style.transform = 'rotate(' + (qiblaBearing - heading) + 'deg)';
}

function qiblaFromCity(idx) {
  const c = CITIES[idx];
  if (!c) return;
  qiblaBearing = bearingToKaaba(c.lat, c.lon);
  qiblaHeading = null;
  qiblaUpdate();
  $('#qiblaStatus').textContent = 'الاتجاه من ' + c.ar + ': ' + Math.round(qiblaBearing) + ' درجة من الشمال. فعّل البوصلة لتوجيه الإبرة مع حركة هاتفك.';
}

function qiblaEnsure() {
  if (!qiblaBearing) qiblaFromCity(parseInt($('#qiblaCity').value || '0', 10));
}

$('#qiblaLocate').addEventListener('click', () => {
  if (!navigator.geolocation) {
    $('#qiblaStatus').textContent = 'المتصفح لا يدعم تحديد الموقع — اختر مدينة من القائمة.';
    return;
  }
  $('#qiblaStatus').textContent = 'جارٍ تحديد موقعك…';
  navigator.geolocation.getCurrentPosition((pos) => {
    qiblaBearing = bearingToKaaba(pos.coords.latitude, pos.coords.longitude);
    qiblaHeading = null;
    qiblaUpdate();
    $('#qiblaStatus').textContent = 'تم تحديد موقعك — الاتجاه ' + Math.round(qiblaBearing) + ' درجة من الشمال.';
  }, () => {
    $('#qiblaStatus').textContent = 'تعذّر الوصول لموقعك — تأكد من إذن الموقع أو اختر مدينة من القائمة.';
  }, { timeout: 10000 });
});

$('#qiblaSensor').addEventListener('click', async () => {
  const onHeading = (e) => {
    let h = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if (typeof e.alpha === 'number') h = (360 - e.alpha) % 360;
    if (h != null) { qiblaHeading = h; qiblaUpdate(); }
  };
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      const res = await DeviceOrientationEvent.requestPermission();
      if (res !== 'granted') { $('#qiblaStatus').textContent = 'لم يُمنح إذن حساس الاتجاه.'; return; }
    }
    window.addEventListener('deviceorientation', onHeading);
    window.addEventListener('deviceorientationabsolute', onHeading);
    $('#qiblaStatus').textContent = 'البوصلة مفعّلة — حرّك هاتفك وستتبع الإبرة اتجاه الكعبة.';
  } catch (e) {
    $('#qiblaStatus').textContent = 'هذا الجهاز لا يدعم حساس الاتجاه.';
  }
});

/* ---------- التسبيح ---------- */
const TASBIH_PRESETS = [
  { text: 'سُبْحَانَ اللَّهِ', target: 33 },
  { text: 'الْحَمْدُ لِلَّهِ', target: 33 },
  { text: 'اللَّهُ أَكْبَرُ', target: 33 },
  { text: 'لَا إِلَٰهَ إِلَّا اللَّهُ', target: 100 },
  { text: 'أَسْتَغْفِرُ اللَّهَ', target: 100 },
  { text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', target: 100 },
  { text: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', target: 100 },
];
const TASBIH_KEY = 'alahmady_tasbih_v1';
let tasbihState = { preset: 0, count: 0, total: 0 };
try {
  const saved = JSON.parse(localStorage.getItem(TASBIH_KEY) || 'null');
  if (saved && typeof saved.count === 'number') tasbihState = saved;
} catch (_) { /* تجاهل */ }
function tasbihSave() {
  try { localStorage.setItem(TASBIH_KEY, JSON.stringify(tasbihState)); } catch (_) { /* تجاهل */ }
}
function tasbihRender() {
  const p = TASBIH_PRESETS[tasbihState.preset];
  $('#tasbihText').textContent = p.text;
  $('#tasbihCount').textContent = tasbihState.count;
  $('#tasbihTarget').textContent = 'الهدف: ' + toArDigits(p.target);
  $('#tasbihTotalN').textContent = toArDigits(tasbihState.total);
  $('#tasbihBar').style.width = Math.min(100, tasbihState.count / p.target * 100) + '%';
  $$('#tasbihPresets .preset-btn').forEach((b, i) => b.classList.toggle('active', i === tasbihState.preset));
}
function tasbihInit() {
  $('#tasbihPresets').innerHTML = TASBIH_PRESETS.map((p, i) =>
    `<button class="preset-btn" data-i="${i}">${esc(p.text)}</button>`).join('');
  $$('#tasbihPresets .preset-btn').forEach(b => b.addEventListener('click', () => {
    tasbihState.preset = parseInt(b.dataset.i, 10);
    tasbihState.count = 0;
    tasbihSave(); tasbihRender();
  }));
  $('#tasbihTap').addEventListener('click', () => {
    tasbihState.count++;
    tasbihState.total++;
    tasbihSave(); tasbihRender();
  });
  $('#tasbihReset').addEventListener('click', () => {
    tasbihState.count = 0;
    tasbihSave(); tasbihRender();
  });
  tasbihRender();
}

/* ---------- صانع البطاقات (canvas) ---------- */
const CARD_BGS = [
  { name: 'ليلي', css: 'linear-gradient(135deg,#0F0E17,#1E1B2E)', stops: ['#0F0E17', '#1E1B2E'] },
  { name: 'إنديجو', css: 'linear-gradient(135deg,#312E81,#6366F1)', stops: ['#312E81', '#6366F1'] },
  { name: 'برتقالي', css: 'linear-gradient(135deg,#7C2D12,#F97316)', stops: ['#7C2D12', '#F97316'] },
  { name: 'أخضر', css: 'linear-gradient(135deg,#022C22,#10B981)', stops: ['#022C22', '#10B981'] },
  { name: 'وردي', css: 'linear-gradient(135deg,#4A044E,#EC4899)', stops: ['#4A044E', '#EC4899'] },
  { name: 'ذهبي', css: 'linear-gradient(135deg,#451A03,#D4AF37)', stops: ['#451A03', '#D4AF37'] },
];
let cardBg = 0;
let cardIconImg = null;

function cardInit() {
  $('#bgPicks').innerHTML = CARD_BGS.map((b, i) =>
    `<button class="bg-pick${i === 0 ? ' active' : ''}" data-i="${i}" style="background:${b.css}" aria-label="${b.name}"></button>`).join('');
  $$('#bgPicks .bg-pick').forEach(b => b.addEventListener('click', () => {
    cardBg = parseInt(b.dataset.i, 10);
    $$('#bgPicks .bg-pick').forEach(x => x.classList.toggle('active', x === b));
    drawCard();
  }));
  const img = new Image();
  img.onload = () => { cardIconImg = img; drawCard(); };
  img.src = 'assets/icon.png';
  $('#cardFontSize').addEventListener('input', drawCard);
  $('#cardText').addEventListener('input', drawCard);
  $('#cardSource').addEventListener('input', drawCard);
  $('#cardSurah').addEventListener('change', () => { fillCardAyahs(); drawCard(); });
  $('#cardAyah').addEventListener('change', drawCard);
  $('#cardRandom').addEventListener('click', async () => {
    const data = await loadQuranData();
    const s = data[Math.floor(Math.random() * data.length)];
    $('#cardSurah').value = String(s.id);
    fillCardAyahs();
    const v = s.verses[Math.floor(Math.random() * s.verses.length)];
    $('#cardAyah').value = String(v.id);
    $('#cardText').value = '';
    drawCard();
  });
  $('#cardDownload').addEventListener('click', () => {
    const c = $('#cardCanvas');
    c.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'alahmady-card.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    }, 'image/png');
  });
  fillCardSurahs();
}

async function fillCardSurahs() {
  const data = await loadQuranData();
  $('#cardSurah').innerHTML = data.map(s => `<option value="${s.id}">${s.id} — سورة ${esc(s.name)}</option>`).join('');
  fillCardAyahs();
  drawCard();
}
function fillCardAyahs() {
  if (!quranData) return;
  const sid = parseInt($('#cardSurah').value || '1', 10);
  const s = quranData.find(x => x.id === sid);
  if (!s) return;
  $('#cardAyah').innerHTML = s.verses.map(v => `<option value="${v.id}">آية ${v.id}</option>`).join('');
}
function cardCurrentText() {
  const manual = ($('#cardText').value || '').trim();
  if (manual) return { text: manual, source: ($('#cardSource').value || '').trim() };
  if (!quranData) return { text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', source: 'الفاتحة — آية 1' };
  const sid = parseInt($('#cardSurah').value || '1', 10);
  const aid = parseInt($('#cardAyah').value || '1', 10);
  const s = quranData.find(x => x.id === sid);
  const v = s && s.verses.find(x => x.id === aid);
  return {
    text: v ? v.text : 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    source: ($('#cardSource').value || '').trim() || (s ? 'سورة ' + s.name + ' — آية ' + aid : ''),
  };
}
function wrapText(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}
function drawCard() {
  const c = $('#cardCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = 1080, H = 1080;
  const bg = CARD_BGS[cardBg];
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, bg.stops[0]);
  grad.addColorStop(1, bg.stops[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // إطار زخرفي
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1;
  ctx.strokeRect(64, 64, W - 128, H - 128);
  // الأيقونة
  if (cardIconImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, 190, 70, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(cardIconImg, W / 2 - 70, 120, 140, 140);
    ctx.restore();
  }
  const { text, source } = cardCurrentText();
  const fontSize = parseInt($('#cardFontSize').value || '44', 10);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.direction = 'rtl';
  ctx.font = fontSize + 'px "KFGQPC Hafs", "Amiri", serif';
  const lines = wrapText(ctx, text, W - 200);
  const lineH = fontSize * 1.9;
  let y = 400 + (lines.length <= 3 ? (3 - lines.length) * lineH / 2 : 0);
  for (const ln of lines) { ctx.fillText(ln, W / 2, y); y += lineH; }
  if (source) {
    ctx.font = '30px "El Messiri", "Cairo", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(source, W / 2, H - 150);
  }
  ctx.font = '26px "El Messiri", "Cairo", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText('الأحمدي', W / 2, H - 100);
}

/* ---------- التهيئة ---------- */
$('#devPhoto').addEventListener('click', () => $('#devZoom').classList.remove('hidden'));
$('#devZoom').addEventListener('click', () => $('#devZoom').classList.add('hidden'));
locationPickerInit(); /* يحمّل قائمة المحافظات ثم يستدعي loadTimes() بنفسه */
renderSurahList();
renderAdhkarCats();
renderBookGrid();
tasbihInit();
cardInit();
route();

/* ---------- زر تثبيت التطبيق (آخر نسخة من موقع التحديثات، يتحدث تلقائيًا) ---------- */
const SVG_DL = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 21h16"/></svg> ';
const UPDATES_SITE_URL = 'https://ahmadi-updates-gamma.vercel.app';
const UPDATES_API_URL = UPDATES_SITE_URL + '/api/version';
async function refreshInstallButtons() {
  const btns = [document.getElementById('installAppBtn'), document.getElementById('installAppBtn2')].filter(Boolean);
  if (!btns.length) return;
  try {
    const res = await fetch(UPDATES_API_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const d = await res.json();
    if (!d.apkUrl) throw new Error('no apkUrl');
    const sizeMb = d.sizeBytes ? Math.round(d.sizeBytes / 1048576) : null;
    const label = 'تثبيت التطبيق' + (d.versionCode ? ' — الإصدار ' + d.versionCode : '') + (sizeMb ? ' · ' + sizeMb + ' ميجا' : '');
    btns.forEach(b => {
      b.href = d.apkUrl;
      b.innerHTML = SVG_DL + label;
      b.removeAttribute('target');
    });
  } catch (e) { /* يبقى الرابط الاحتياطي لموقع التحديثات كما هو في HTML */ }
}
refreshInstallButtons();
setInterval(refreshInstallButtons, 30000);

/* رابط عميق لصفحة مصحف: ?page=50 يفتح الصفحة 50 مباشرة (مفيد للمشاركة والاختبار) */
(function () {
  const p = parseInt(new URLSearchParams(location.search).get('page') || '0', 10);
  if (p >= 1 && p <= 604) {
    loadQuranData().then(loadMushafData).then(() => openMushafPage(p)).catch(() => {});
  }
})();
