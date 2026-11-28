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

/* ---------- مواقيت الصلاة (AlAdhan API — الطريقة المصرية 5) ---------- */
const TIMES_CACHE_KEY = 'alahmady_times_v1';
const CITY_KEY = 'alahmady_city';
let prayerData = null; // {date, timings:{...}, hijri}
let nextPrayer = null; // {key, at:Date}

function citySelectInit() {
  const sel = $('#citySelect');
  sel.innerHTML = CITIES.map((c, i) => `<option value="${i}">${c.ar}</option>`).join('');
  const saved = parseInt(localStorage.getItem(CITY_KEY) || '0', 10);
  sel.value = String(CITIES[saved] ? saved : 0);
  sel.addEventListener('change', () => {
    localStorage.setItem(CITY_KEY, sel.value);
    loadTimes(true);
  });
  $('#refreshTimes').addEventListener('click', () => loadTimes(true));
  const q = $('#qiblaCity');
  q.innerHTML = CITIES.map((c, i) => `<option value="${i}">${c.ar}</option>`).join('');
  q.value = sel.value;
  q.addEventListener('change', () => qiblaFromCity(parseInt(q.value, 10)));
}

async function fetchTimings(city, dateStr) {
  const url = 'https://api.aladhan.com/v1/timingsByCity?city=' + encodeURIComponent(city.en) +
    '&country=Egypt&method=5&date=' + dateStr;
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
  const idx = parseInt($('#citySelect').value, 10) || 0;
  const city = CITIES[idx];
  const errBox = $('#timesError');
  const cachedNote = $('#timesCachedNote');
  errBox.classList.add('hidden');
  cachedNote.classList.add('hidden');
  $('#dateLine').textContent = city.ar + ' — جارٍ تحميل المواقيت…';
  const today = new Date();
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  try {
    const [d0, d1] = await Promise.all([
      fetchTimings(city, todayStr(today)),
      fetchTimings(city, todayStr(tomorrow)),
    ]);
    prayerData = {
      city, today: d0, tomorrow: d1,
      dates: Object.assign(timingsToDates(d0.timings, today), {}),
      datesTomorrow: timingsToDates(d1.timings, tomorrow),
    };
    localStorage.setItem(TIMES_CACHE_KEY, JSON.stringify({
      city: idx, savedAt: Date.now(), today: d0, tomorrow: d1,
    }));
    renderTimes();
  } catch (e) {
    // Fallback: last cached timings for this city
    try {
      const raw = localStorage.getItem(TIMES_CACHE_KEY);
      if (raw) {
        const c = JSON.parse(raw);
        if (c.city === idx && c.today && c.tomorrow) {
          prayerData = {
            city, today: c.today, tomorrow: c.tomorrow,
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
    $('#dateLine').textContent = city.ar + ' — المواقيت غير متاحة حاليًا';
  }
}

function renderTimes() {
  const d = prayerData;
  const h = d.today.date.hijri;
  const g = d.today.date.gregorian;
  $('#dateLine').textContent = d.city.ar + ' • ' + h.weekday.ar + ' ' + h.day + ' ' + h.month.ar + ' ' + h.year + 'هـ • ' +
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

/* ---------- القرآن (نص عثماني مضمّن + تلاوة everyayah) ---------- */
let quranData = null;
let currentSurah = null;
let audioEl = null;
let playingSurah = null;

async function loadQuranData() {
  if (quranData) return quranData;
  const res = await fetch('data/quran.json');
  if (!res.ok) throw new Error('تعذّر تحميل نص القرآن');
  quranData = await res.json();
  return quranData;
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
  } catch (e) {
    list.innerHTML = '<p class="error-box">تعذّر تحميل فهرس السور. (' + esc(e.message || e) + ')</p>';
  }
}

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
  if (audioEl) { audioEl.pause(); audioEl = null; }
  playingSurah = null;
  $$('.ayah.playing').forEach(a => a.classList.remove('playing'));
  $('#surahPlayBtn').disabled = !currentSurah;
}
$('#surahStopBtn').addEventListener('click', stopAudio);

function playAyah(surah, ayah, onEnd) {
  stopAudio();
  audioEl = new Audio(ayahAudioUrl(surah, ayah));
  audioEl.play().catch(() => {});
  audioEl.addEventListener('ended', () => { if (onEnd) onEnd(); });
  return audioEl;
}

async function openSurah(id) {
  const data = await loadQuranData();
  const s = data.find(x => x.id === id);
  if (!s) return;
  currentSurah = s;
  stopAudio();
  $('#surahList').classList.add('hidden');
  $('#reader').classList.remove('hidden');
  $('#readerTitle').textContent = 'سورة ' + s.name;
  $('#readerMeta').textContent = s.total_verses + ' آية • ' + (s.type === 'meccan' ? 'مكية' : 'مدنية');
  $('#readerBismillah').style.display = (s.id === 1 || s.id === 9) ? 'none' : '';
  const box = $('#ayahs');
  box.innerHTML = s.verses.map(v =>
    `<span class="ayah" data-ayah="${v.id}">${esc(v.text)}<span class="ayah-num">﴿${toArDigits(v.id)}﴾</span></span> `
  ).join('');
  $$('.ayah', box).forEach(a => a.addEventListener('click', () => {
    $$('.ayah.playing', box).forEach(x => x.classList.remove('playing'));
    a.classList.add('playing');
    playAyah(s.id, parseInt(a.dataset.ayah, 10), () => a.classList.remove('playing'));
  }));
  $('#surahPlayBtn').disabled = false;
  window.scrollTo({ top: 0 });
}

$('#readerBack').addEventListener('click', () => {
  stopAudio();
  currentSurah = null;
  $('#reader').classList.add('hidden');
  $('#surahList').classList.remove('hidden');
  $('#surahPlayBtn').disabled = true;
});

$('#surahPlayBtn').addEventListener('click', () => {
  if (!currentSurah) return;
  const s = currentSurah;
  playingSurah = s.id;
  let i = 0;
  const box = $('#ayahs');
  const playNext = () => {
    if (!playingSurah || playingSurah !== s.id) return;
    if (i >= s.verses.length) { stopAudio(); return; }
    const v = s.verses[i];
    $$('.ayah.playing', box).forEach(x => x.classList.remove('playing'));
    const el = $('.ayah[data-ayah="' + v.id + '"]', box);
    if (el) { el.classList.add('playing'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    i++;
    playAyah(s.id, v.id, playNext);
  };
  playNext();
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
citySelectInit();
renderSurahList();
renderAdhkarCats();
renderBookGrid();
tasbihInit();
cardInit();
loadTimes();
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
