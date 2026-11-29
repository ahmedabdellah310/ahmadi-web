'use strict';
/* مساعد الأحمدي AI — شات الموقع
   التخزين: Supabase (مشروع nusus) عبر REST + Realtime — نفس نمط شات مَكْنُونِي بالظبط:
   جداول help_chat_sessions / help_chat_messages + Realtime + رفع الوسائط: الصور عبر
   /api/upload-media (imgbb)، والرسائل الصوتية مباشرة إلى Cloudinary من المتصفح —
   Catbox لا يرسل CORS headers فلا يمكن للمتصفح قراءة نتيجة رفعه، كما أنه يرفض
   عناوين سيرفر Vercel، فلا طريق للصوت عبر السيرفر إطلاقًا.
   + حفظ محلي (cache-first مثل مَكْنُونِي): الرسائل تظهر من localStorage فورًا ثم تُحدَّث من السيرفر.
   + قائمة انتظار محلية (outbox): الرسالة تُحفظ على الجهاز أولًا وتُرسل تلقائيًا عند عودة النت.
   الردود تأتي من خط أنابيب بوت تيليجرام أحمد — الصفحة لا تخترع أي رد محليًا. */

const SUPABASE_URL = 'https://xmkqrzuuaylrucvznyew.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhta3FyenV1YXlscnVjdnpueWV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0Njk3NzgsImV4cCI6MjExMTA0NTc3OH0.1YqjU9d1OpSLudW6Rla4tAH0w8XSZd163C9PQjFdp4o';
const UPLOAD_URL = 'https://ahmadi-updates-gamma.vercel.app/api/upload-media';
/* Cloudinary — رفع صوتي غير موقَّع (unsigned): اسم السحابة واسم الـ preset فقط
 * يعيشان في هذا الملف، وهما علنيان بالتصميم (لا يوجد أي سرّ هنا). */
const CLOUDINARY_UPLOAD_URL = 'https://api.cloudinary.com/v1_1/kjmsgwpf/auto/upload';
const CLOUDINARY_PRESET = 'alahmady_voice';
const ICON_URL = 'https://ahmadi-updates-gamma.vercel.app/icon.png';
const REACT_EMOJIS = ['❤️', '👍', '😂', '😮', '😢', '🙏'];
const PICKER_EMOJIS = ['😊','😂','❤️','🙏','👍','😮','😢','🤲','🕌','📖','🌙','⭐','✨','💡','👏','🤝','😍','🥰','😇','🤔','😴','👋','💪','🌹','🌸','🍀','🎉','🙌','👌','✌️','🤗','😌','😔','😭','😡','🤯','😴','🕋','📿','☪️'];
const MAX_REC_SECONDS = 120;
const MAX_SEND_ATTEMPTS = 3;

const $ = s => document.querySelector(s);
const uid = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtTime = iso => { try { const d = new Date(iso); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); } catch (e) { return ''; } };
const fmtDur = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function linkify(text) {
  return esc(text).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
}
function waveBars(seed, n) {
  let h = 0; for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  let out = '';
  for (let i = 0; i < n; i++) { h = (h * 1103515245 + 12345) >>> 0; out += '<i style="height:' + (7 + (h % 19)) + 'px"></i>'; }
  return out;
}

const S = {
  key: localStorage.getItem('alahmady_hc_key') || null,
  id: localStorage.getItem('alahmady_hc_id') || null,
  msgs: new Map(),
  outbox: [],
  pinned: new Set(),
  replyTo: null,
  tablesReady: true,
  online: navigator.onLine,
  flushing: false,
  tempBlobs: new Map(),
  audio: null,
  audioBtn: null,
};
try { S.outbox = JSON.parse(localStorage.getItem('alahmady_hc_outbox') || '[]'); } catch (e) { S.outbox = []; }
try { S.pinned = new Set(JSON.parse(localStorage.getItem('alahmady_hc_pinned') || '[]')); } catch (e) { S.pinned = new Set(); }
if (!S.key) { S.key = 'hc_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem('alahmady_hc_key', S.key); }

const cacheKey = () => 'alahmady_hc_cache_' + S.key;
function saveCache() {
  try {
    const arr = [...S.msgs.values()].filter(m => !m._temp).slice(-200);
    localStorage.setItem(cacheKey(), JSON.stringify(arr));
  } catch (e) { /* localStorage full — keep going */ }
}
function loadCache() {
  try {
    const arr = JSON.parse(localStorage.getItem(cacheKey()) || '[]');
    arr.forEach(m => S.msgs.set(m.id, m));
  } catch (e) { /* ignore */ }
}
function saveOutbox() { try { localStorage.setItem('alahmady_hc_outbox', JSON.stringify(S.outbox)); } catch (e) { /* ignore */ } }
function savePinned() { try { localStorage.setItem('alahmady_hc_pinned', JSON.stringify([...S.pinned])); } catch (e) { /* ignore */ } }

/* ---------- Supabase REST ---------- */
function sbHeaders(extra) {
  return Object.assign({ apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY, 'Content-Type': 'application/json' }, extra || {});
}
async function sb(path, opts) {
  const res = await fetch(SUPABASE_URL + '/rest/v1/' + path, opts);
  if (res.status === 404) { const t = await res.text().catch(() => ''); if (t.indexOf('PGRST205') !== -1 || t.indexOf('Could not find the table') !== -1) { S.tablesReady = false; throw new Error('tables-missing'); } }
  if (!res.ok) { const t = await res.text().catch(() => ''); throw new Error('sb-' + res.status + ' ' + t.slice(0, 120)); }
  return res.json();
}
async function ensureSession() {
  if (S.id) return S.id;
  const rows = await sb('help_chat_sessions', {
    method: 'POST',
    headers: sbHeaders({ Prefer: 'return=representation' }),
    body: JSON.stringify({ session_key: S.key }),
  });
  S.id = rows[0].id;
  localStorage.setItem('alahmady_hc_id', S.id);
  S.tablesReady = true;
  return S.id;
}
async function loadFromServer() {
  if (!S.id) return;
  const rows = await sb('help_chat_messages?session_id=eq.' + S.id + '&order=created_at.asc&limit=300', { headers: sbHeaders() });
  let changed = false;
  rows.forEach(r => {
    const old = S.msgs.get(r.id);
    absorbTemp(r);
    if (!old || JSON.stringify(old) !== JSON.stringify(r)) { S.msgs.set(r.id, r); changed = true; }
  });
  if (changed) { saveCache(); render(); }
  S.tablesReady = true;
}
async function patchMsg(id, fields) {
  return sb('help_chat_messages?id=eq.' + id, { method: 'PATCH', headers: sbHeaders({ Prefer: 'return=representation' }), body: JSON.stringify(fields) });
}

/* ---------- Realtime (supabase-js من CDN؛ إن لم يتحمل نكتفي بالـ polling) ---------- */
let rtChannel = null;
function subscribeRealtime() {
  if (!S.id || !window.supabase || rtChannel) return;
  try {
    const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    rtChannel = client.channel('hc-' + S.id)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'help_chat_messages', filter: 'session_id=eq.' + S.id }, payload => {
        if (payload.eventType === 'DELETE') { S.msgs.delete(payload.old.id); saveCache(); render(); return; }
        const row = payload.new;
        if (row) { absorbTemp(row); S.msgs.set(row.id, row); saveCache(); render(); }
      })
      .subscribe();
  } catch (e) { /* polling covers it */ }
}

/* ---------- العرض ---------- */
const listEl = () => $('#chatMsgs');
function visibleMsgs() {
  const all = [...S.msgs.values()]
    .filter(m => !(m.deleted_for || []).includes(S.key))
    .filter(m => !m._hide)
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  // Dedupe safety net: a local echo is dropped once its server row arrived
  // (one-to-one: each server row absorbs at most one echo, so sending the
  // same text twice never collapses two real messages).
  const used = new Set();
  const out = [];
  for (const m of all) {
    if (m._temp) {
      const match = all.find(s => !s._temp && !used.has(s.id) &&
        s.direction === m.direction && s.kind === m.kind && s.content === m.content &&
        new Date(s.created_at) - new Date(m.created_at) >= 0 &&
        new Date(s.created_at) - new Date(m.created_at) < 10 * 60 * 1000);
      if (match) { used.add(match.id); continue; }
    }
    out.push(m);
  }
  return out;
}
/* A server row replaces its local echo (same message, same direction/kind/
   content, created minutes after the echo) instead of showing beside it. */
function absorbTemp(real) {
  if (!real || !real.id) return;
  for (const m of [...S.msgs.values()]) {
    if (!m._temp) continue;
    if (m.direction === real.direction && m.kind === real.kind && m.content === real.content) {
      const dt = new Date(real.created_at) - new Date(m.created_at);
      if (dt >= 0 && dt < 10 * 60 * 1000) {
        S.msgs.delete(m.id);
        S.outbox = S.outbox.filter(o => o.id !== m.id);
      }
    }
  }
}
function isTyping() {
  const arr = visibleMsgs();
  for (let i = arr.length - 1; i >= 0; i--) {
    if (arr[i].direction === 'bot') return false;
    if (arr[i].direction === 'user' && arr[i].status === 'processing') return true;
  }
  return false;
}
function ticksFor(m) {
  if (m.direction !== 'user') return '';
  if (m._failed) return '<span class="ticks fail" title="فشل الإرسال">!</span>';
  if (m._temp || m.status === 'pending') return '<span class="ticks grey" title="تم الإرسال">' + tickSvg(1) + '</span>';
  if (m.status === 'processing') return '<span class="ticks grey" title="تم الاستلام">' + tickSvg(2) + '</span>';
  return '<span class="ticks blue" title="تم الرد">' + tickSvg(2) + '</span>';
}
function tickSvg(n) {
  const one = '<path d="M1.5 12.5l4.5 4.5L14.5 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
  const two = '<path d="M1 12.5l4 4L12.5 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.5 15.5l1.5 1.5L17.5 8.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
  return '<svg viewBox="0 0 18 18">' + (n === 2 ? two : one) + '</svg>';
}
function quoteHtml(m) {
  if (!m.reply_to_id) return '';
  const orig = S.msgs.get(m.reply_to_id);
  const who = orig ? (orig.direction === 'bot' ? 'مساعد الأحمدي AI' : 'أنت') : 'رسالة';
  const txt = !orig ? 'رسالة محذوفة' : orig.deleted_for_everyone ? 'تم حذف هذه الرسالة' : (orig.kind === 'image' ? 'صورة' : orig.kind === 'voice' ? 'رسالة صوتية' : (orig.content || '').slice(0, 80));
  return '<div class="m-quote"><span class="q-who">' + esc(who) + '</span>' + esc(txt) + '</div>';
}
function reactsHtml(m) {
  const r = m.reactions || {};
  const keys = Object.keys(r).filter(k => (r[k] || []).length > 0);
  if (!keys.length) return '';
  return '<div class="m-reacts">' + keys.map(k =>
    '<span class="pill' + ((r[k] || []).includes(S.key) ? ' mine' : '') + '" data-react="' + esc(k) + '">' + esc(k) + ' ' + r[k].length + '</span>'
  ).join('') + '</div>';
}
function mediaSrc(m) { return m.media_url || m._localUrl || null; }
function bodyHtml(m) {
  if (m.deleted_for_everyone) {
    return '<div class="m-text">' + trashSvg() + ' تم حذف هذه الرسالة</div>';
  }
  const src = mediaSrc(m);
  let inner = '';
  if (m.kind === 'image' && src) {
    inner += '<div class="m-photo"><img src="' + esc(src) + '" alt="صورة" loading="lazy"></div>';
  }
  if (m.kind === 'voice' && src) {
    const dur = (m.content || '').match(/^\d+:\d{2}$/) ? m.content : '0:00';
    inner += '<div class="m-voice"><button class="v-play" data-voice="' + esc(src) + '" aria-label="تشغيل">' + playSvg() + '</button><span class="v-wave">' + waveBars(m.id, 18) + '</span><span class="v-dur">' + esc(dur) + '</span></div>';
  }
  if (m.kind === 'text' || (m.kind === 'image' && m.content)) {
    inner += '<div class="m-text">' + linkify(m.content || '') + '</div>';
  }
  return inner;
}
function trashSvg() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>'; }
function failSvg() { return '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1 6h2v6h-2V8zm0 8h2v2h-2v-2z"/></svg>'; }
function playSvg() { return '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5z"/></svg>'; }
function pinSvg() { return '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 9V4h1a1 1 0 0 0 0-2H7a1 1 0 0 0 0 2h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z"/></svg>'; }

function render() {
  const el = listEl();
  if (!el) return;
  const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 90;
  S.stickBottom = nearBottom;
  const arr = visibleMsgs();
  if (!arr.length) {
    el.innerHTML = '<div class="chat-empty"><img src="' + ICON_URL + '" onerror="this.onerror=null;this.src=\'assets/icon.png\'" alt="مساعد الأحمدي AI"><h2>مساعد الأحمدي AI</h2><p>اسأل عن مواقيت الصلاة، أو القرآن، أو الأذكار، أو أي حاجة في التطبيق — وهيرد عليك فورًا.</p>' +
      (S.tablesReady ? '' : '<p class="setup-note">جارٍ تجهيز الشات… سيعمل خلال لحظات.</p>') + '</div>';
  } else {
    el.innerHTML = arr.map((m, i) => {
      const pinned = S.pinned.has(m.id);
      // WhatsApp spacing: clear gap when the sender changes, small gap
      // between consecutive bubbles from the same sender.
      const gap = (i === 0 || arr[i - 1].direction !== m.direction) ? ' gap' : '';
      const body = m.deleted_for_everyone
        ? bodyHtml(m)
        : quoteHtml(m) + bodyHtml(m) + reactsHtml(m);
      return '<div class="msg ' + (m.direction === 'user' ? 'me' : 'bot') + gap + (m.deleted_for_everyone ? ' deleted' : '') + (m._failed ? ' failed' : '') + '" data-id="' + esc(m.id) + '">' +
        (pinned ? '<span class="m-pin">' + pinSvg() + '</span>' : '') +
        body +
        (m._failed ? '<div class="m-failed">' + failSvg() + ' فشل الإرسال — اضغط لإعادة المحاولة</div>' : '') +
        '<div class="m-meta"><span class="m-time">' + fmtTime(m.created_at) + '</span>' + ticksFor(m) + '</div></div>';
    }).join('') +
    (isTyping() ? '<div class="typing-bubble"><span class="tw">يكتب</span><i></i><i></i><i></i></div>' : '');
  }
  updateStatus();
  const stick = () => { if (S.stickBottom) el.scrollTop = el.scrollHeight; };
  stick();
  requestAnimationFrame(stick);
  // الصور تزيد ارتفاع القائمة بعد تحميلها — أعد التثبيت للأسفل إن كان المستخدم في الأسفل
  el.querySelectorAll('.m-photo img').forEach(img => {
    if (!img.complete) img.addEventListener('load', stick, { once: true });
  });
}
function updateStatus() {
  const st = $('#chatStatus');
  if (!st) return;
  if (!S.online) { st.textContent = 'غير متصل — الرسايل هتتبعت لما النت يرجع'; st.classList.remove('typing'); return; }
  if (isTyping()) { st.textContent = 'يكتب…'; st.classList.add('typing'); return; }
  st.textContent = 'متصل الآن';
  st.classList.remove('typing');
}

/* ---------- الإرسال + قائمة الانتظار المحلية ---------- */
function localMsg(kind, content, mediaUrl, replyToId) {
  return {
    id: uid(), _temp: true, session_id: S.id || null, direction: 'user', kind: kind,
    content: content || '', media_url: mediaUrl || null, reply_to_id: replyToId || null,
    reactions: {}, deleted_for: [], deleted_for_everyone: false, status: 'pending',
    created_at: new Date().toISOString(),
  };
}
function enqueue(msg, mediaData) {
  S.msgs.set(msg.id, msg);
  S.outbox.push({ id: msg.id, kind: msg.kind, content: msg.content, reply_to_id: msg.reply_to_id, mediaData: mediaData || null, media_url: msg.media_url || null });
  saveOutbox(); saveCache(); render();
}
async function flushOutbox() {
  if (S.flushing || !S.online || !S.outbox.length) return;
  S.flushing = true;
  try {
    for (const item of [...S.outbox]) {
      const msg = S.msgs.get(item.id);
      if (!msg) { S.outbox = S.outbox.filter(o => o.id !== item.id); continue; }
      // A failed row waits for the user to tap it — the loop never retries
      // it on its own, and it never blocks the other rows.
      if (msg._failed) continue;
      try {
        let mediaUrl = item.media_url || null;
        if (item.mediaData && !mediaUrl) {
          mediaUrl = await uploadDataUrl(item.mediaData, item.kind === 'voice' ? 'voice.webm' : 'photo.jpg');
          item.media_url = mediaUrl; msg.media_url = mediaUrl;
        }
        const sid = await ensureSession();
        const rows = await sb('help_chat_messages', {
          method: 'POST',
          headers: sbHeaders({ Prefer: 'return=representation' }),
          body: JSON.stringify({ session_id: sid, direction: 'user', kind: item.kind, content: item.content || '', media_url: mediaUrl, reply_to_id: item.reply_to_id || null, status: 'pending' }),
        });
        const real = rows[0];
        S.msgs.delete(item.id);
        S.msgs.set(real.id, real);
        S.outbox = S.outbox.filter(o => o.id !== item.id);
        saveOutbox(); saveCache(); render();
      } catch (e) {
        if (e.message === 'tables-missing') break;
        // Counted failure: after 3 tries the message shows as failed
        // (red mark + tap to retry) instead of hanging on the clock.
        // A voice note whose upload the server rejects fails every time,
        // so it must surface, not spin.
        item._fails = (item._fails || 0) + 1;
        if (item._fails >= MAX_SEND_ATTEMPTS) { msg._failed = true; saveCache(); }
        saveOutbox();
      }
    }
  } finally { S.flushing = false; render(); }
}
/* Retry a failed message in place — same row, never a second bubble. */
function retryFailed(msgId) {
  const msg = S.msgs.get(msgId);
  if (!msg || !msg._failed) return;
  msg._failed = false;
  const item = S.outbox.find(o => o.id === msgId);
  if (item) item._fails = 0;
  saveOutbox(); saveCache(); render();
  flushOutbox();
}
let lastSent = { text: '', at: 0 };
function sendText() {
  const box = $('#msgInput');
  const text = (box.value || '').trim();
  if (!text) return;
  // Double-tap guard: the same text twice within a second is one send.
  const now = Date.now();
  if (text === lastSent.text && now - lastSent.at < 800) return;
  lastSent = { text, at: now };
  const replyTo = S.replyTo; S.replyTo = null; updateReplyBar();
  box.value = ''; autoGrow(box); updateSendState();
  enqueue(localMsg('text', text, null, replyTo));
  flushOutbox();
}

/* ---------- رفع الوسائط ---------- */
function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}
function dataUrlToBlob(dataUrl) {
  const parts = dataUrl.split(',');
  const mime = (parts[0].match(/:(.*?);/) || [])[1] || 'application/octet-stream';
  const bin = atob(parts[1]);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}
/* رفع صوتي مباشر إلى Cloudinary (unsigned preset): يرجع الرابط العام للملف. */
async function uploadVoiceToCloudinary(blob, filename) {
  const fd = new FormData();
  fd.append('file', blob, filename);
  fd.append('upload_preset', CLOUDINARY_PRESET);
  const res = await fetch(CLOUDINARY_UPLOAD_URL, { method: 'POST', body: fd });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json || !json.secure_url) throw new Error('upload-failed');
  return json.secure_url;
}
async function uploadBlob(blob, filename) {
  if (/\.webm$/i.test(filename)) return uploadVoiceToCloudinary(blob, filename);
  const fd = new FormData();
  fd.append('fileToUpload', blob, filename);
  const res = await fetch(UPLOAD_URL, { method: 'POST', body: fd });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json || !json.success || !json.url) throw new Error('upload-failed');
  return json.url;
}
async function uploadDataUrl(dataUrl, filename) {
  return uploadBlob(dataUrlToBlob(dataUrl), filename);
}
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const max = 1280;
      let w = img.naturalWidth, h = img.naturalHeight;
      if (w > max || h > max) { const k = Math.min(max / w, max / h); w = Math.round(w * k); h = Math.round(h * k); }
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      c.toBlob(b => b ? resolve(b) : reject(new Error('compress-failed')), 'image/jpeg', 0.72);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
async function sendPhoto(file) {
  if (!file) return;
  try {
    const blob = await compressImage(file);
    const dataUrl = await blobToDataUrl(blob);
    const msg = localMsg('image', '', null, S.replyTo);
    S.replyTo = null; updateReplyBar();
    msg._localUrl = dataUrl;
    S.msgs.set(msg.id, msg);
    S.outbox.push({ id: msg.id, kind: 'image', content: '', reply_to_id: msg.reply_to_id, mediaData: dataUrl, media_url: null });
    saveOutbox(); saveCache(); render();
    flushOutbox();
  } catch (e) { alert('تعذّر تجهيز الصورة — جرّب صورة تانية.'); }
}
async function sendVoice(blob, seconds) {
  const dataUrl = await blobToDataUrl(blob);
  const msg = localMsg('voice', fmtDur(seconds), null, S.replyTo);
  S.replyTo = null; updateReplyBar();
  msg._localUrl = URL.createObjectURL(blob);
  S.msgs.set(msg.id, msg);
  S.outbox.push({ id: msg.id, kind: 'voice', content: fmtDur(seconds), reply_to_id: msg.reply_to_id, mediaData: dataUrl, media_url: null });
  saveOutbox(); saveCache(); render();
  flushOutbox();
}

/* ---------- التسجيل الصوتي ---------- */
let recorder = null, recChunks = [], recStart = 0, recTimer = null;
async function toggleRecording() {
  const btn = $('#micBtn');
  if (recorder) { stopRecording(true); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : undefined;
    recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    recChunks = [];
    recorder.ondataavailable = e => { if (e.data.size) recChunks.push(e.data); };
    recorder.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      const secs = Math.max(1, Math.round((Date.now() - recStart) / 1000));
      if (recChunks.length) sendVoice(new Blob(recChunks, { type: recorder.mimeType || 'audio/webm' }), Math.min(secs, MAX_REC_SECONDS));
      recorder = null;
    };
    recorder.start();
    recStart = Date.now();
    btn.classList.add('recording');
    $('#recBar').classList.add('show');
    recTimer = setInterval(() => {
      const s = Math.floor((Date.now() - recStart) / 1000);
      $('#recTime').textContent = fmtDur(s);
      if (s >= MAX_REC_SECONDS) stopRecording(true);
    }, 500);
  } catch (e) { alert('تعذّر الوصول للميكروفون — فعّل الإذن وحاول تاني.'); }
}
function stopRecording(send) {
  clearInterval(recTimer);
  $('#recBar').classList.remove('show');
  $('#micBtn').classList.remove('recording');
  if (recorder) { if (!send) { recorder.onstop = () => { recorder.stream && recorder.stream.getTracks().forEach(t => t.stop()); recorder = null; }; } recorder.stop(); }
}

/* ---------- التفاعلات والحذف والتثبيت ---------- */
async function toggleReaction(msgId, emoji) {
  const m = S.msgs.get(msgId);
  if (!m || m._temp) return;
  const r = JSON.parse(JSON.stringify(m.reactions || {}));
  const arr = r[emoji] || [];
  const i = arr.indexOf(S.key);
  if (i === -1) arr.push(S.key); else arr.splice(i, 1);
  if (arr.length) r[emoji] = arr; else delete r[emoji];
  m.reactions = r; saveCache(); render();
  try { const rows = await patchMsg(msgId, { reactions: r }); if (rows && rows[0]) { S.msgs.set(msgId, rows[0]); saveCache(); render(); } } catch (e) { /* يُعاد عند التحديث */ }
}
async function deleteForMe(msgId) {
  const m = S.msgs.get(msgId);
  if (!m) return;
  const arr = [...(m.deleted_for || [])];
  if (!arr.includes(S.key)) arr.push(S.key);
  m.deleted_for = arr; saveCache(); render();
  if (!m._temp) { try { await patchMsg(msgId, { deleted_for: arr }); } catch (e) { /* محفوظ محليًا */ } }
  S.outbox = S.outbox.filter(o => o.id !== msgId); saveOutbox();
}
async function deleteForEveryone(msgId) {
  const m = S.msgs.get(msgId);
  if (!m) return;
  m.deleted_for_everyone = true; saveCache(); render();
  if (!m._temp) { try { await patchMsg(msgId, { deleted_for_everyone: true }); } catch (e) { /* يُعاد عند التحديث */ } }
}
function togglePin(msgId) {
  if (S.pinned.has(msgId)) S.pinned.delete(msgId); else S.pinned.add(msgId);
  savePinned(); render();
}

/* ---------- الرد ---------- */
function setReply(msgId) {
  S.replyTo = msgId;
  updateReplyBar();
  $('#msgInput').focus();
}
function updateReplyBar() {
  const bar = $('#replyBar');
  if (!S.replyTo) { bar.classList.remove('show'); return; }
  const m = S.msgs.get(S.replyTo);
  const txt = !m ? 'رسالة' : m.deleted_for_everyone ? 'تم حذف هذه الرسالة' : m.kind === 'image' ? 'صورة' : m.kind === 'voice' ? 'رسالة صوتية' : (m.content || '').slice(0, 80);
  bar.querySelector('.rb-text').innerHTML = '<b>رد على ' + (m && m.direction === 'bot' ? 'مساعد الأحمدي AI' : 'نفسك') + ':</b> ' + esc(txt);
  bar.classList.add('show');
}

/* ---------- ورقة الإجراءات ---------- */
let sheetMsgId = null;
function openSheet(msgId) {
  sheetMsgId = msgId;
  const m = S.msgs.get(msgId);
  const mine = m && (m.reactions || {}) && Object.keys(m.reactions).some(k => (m.reactions[k] || []).includes(S.key));
  document.querySelectorAll('#sheet .sheet-emojis button').forEach(b => {
    const on = m && ((m.reactions || {})[b.dataset.e] || []).includes(S.key);
    b.classList.toggle('on', !!on);
  });
  $('#sheetBackdrop').classList.add('show');
  $('#sheet').classList.add('show');
}
function closeSheet() {
  sheetMsgId = null;
  $('#sheetBackdrop').classList.remove('show');
  $('#sheet').classList.remove('show');
}

/* ---------- واجهة الإدخال ---------- */
function autoGrow(box) { box.style.height = 'auto'; box.style.height = Math.min(box.scrollHeight, 120) + 'px'; }
function updateSendState() {
  $('#sendBtn').disabled = !($('#msgInput').value || '').trim();
}
function insertEmoji(e) {
  const box = $('#msgInput');
  const s = box.selectionStart || box.value.length, en = box.selectionEnd || box.value.length;
  box.value = box.value.slice(0, s) + e + box.value.slice(en);
  box.focus();
  box.selectionStart = box.selectionEnd = s + e.length;
  autoGrow(box); updateSendState();
}

/* ---------- عارض الصور بملء الشاشة (زي واتساب) ---------- */
function openLightbox(src) {
  $('#lbImg').src = src;
  $('#lightbox').classList.add('show');
  document.body.style.overflow = 'hidden';
}
function closeLightbox() {
  $('#lightbox').classList.remove('show');
  $('#lbImg').removeAttribute('src');
  document.body.style.overflow = '';
}

/* ---------- تشغيل الصوت ---------- */
function toggleAudio(url, btn) {
  if (S.audio && S.audioBtn === btn && !S.audio.paused) { S.audio.pause(); btn.innerHTML = playSvg(); return; }
  if (S.audio) { S.audio.pause(); if (S.audioBtn) S.audioBtn.innerHTML = playSvg(); }
  const a = new Audio(url);
  S.audio = a; S.audioBtn = btn;
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  a.onended = () => { btn.innerHTML = playSvg(); S.audio = null; };
  a.play().catch(() => { btn.innerHTML = playSvg(); });
}

/* ---------- اللمس: ضغطة مطوّلة + سحب للرد ---------- */
function bindMsgGestures() {
  const el = listEl();
  let lpTimer = null, startX = 0, startY = 0, startId = null, moved = false;
  el.addEventListener('pointerdown', e => {
    const msgEl = e.target.closest('.msg');
    if (!msgEl) return;
    startId = msgEl.dataset.id; startX = e.clientX; startY = e.clientY; moved = false;
    lpTimer = setTimeout(() => { if (startId) openSheet(startId); lpTimer = null; }, 550);
  });
  el.addEventListener('pointermove', e => {
    if (!lpTimer && !startId) return;
    if (Math.abs(e.clientX - startX) > 12 || Math.abs(e.clientY - startY) > 12) { moved = true; clearTimeout(lpTimer); lpTimer = null; }
  });
  el.addEventListener('pointerup', e => {
    clearTimeout(lpTimer); lpTimer = null;
    if (startId && moved && Math.abs(e.clientX - startX) > 60 && Math.abs(e.clientY - startY) < 45) setReply(startId);
    startId = null;
  });
  el.addEventListener('pointercancel', () => { clearTimeout(lpTimer); lpTimer = null; startId = null; });
  el.addEventListener('contextmenu', e => {
    const msgEl = e.target.closest('.msg');
    if (msgEl) { e.preventDefault(); openSheet(msgEl.dataset.id); }
  });
  el.addEventListener('click', e => {
    const pill = e.target.closest('.pill');
    if (pill) { const msgEl = e.target.closest('.msg'); toggleReaction(msgEl.dataset.id, pill.dataset.react); return; }
    const failed = e.target.closest('.msg.failed');
    if (failed) { retryFailed(failed.dataset.id); return; }
    const vbtn = e.target.closest('.v-play');
    if (vbtn) { toggleAudio(vbtn.dataset.voice, vbtn); return; }
    const img = e.target.closest('.m-photo img');
    if (img) { openLightbox(img.src); }
  });
}

/* ---------- تهيئة ---------- */
function setOnline(on) {
  S.online = on;
  $('#offlineBanner').classList.toggle('show', !on);
  updateStatus();
  if (on) flushOutbox();
}
async function tick() {
  if (!S.id) return;
  try { await loadFromServer(); } catch (e) { if (e.message === 'tables-missing') { render(); setTimeout(tick, 10000); } }
}
function init() {
  // استعادة الرسائل المعلّقة من الجلسة السابقة (تظهر فورًا من الكاش)
  loadCache();
  S.outbox.forEach(o => {
    if (!S.msgs.get(o.id)) {
      S.msgs.set(o.id, { id: o.id, _temp: true, _failed: (o._fails || 0) >= MAX_SEND_ATTEMPTS, _localUrl: o.mediaData || null, session_id: S.id || null, direction: 'user', kind: o.kind, content: o.content || '', media_url: o.media_url || null, reply_to_id: o.reply_to_id || null, reactions: {}, deleted_for: [], deleted_for_everyone: false, status: 'pending', created_at: new Date().toISOString() });
    }
  });
  render();

  const box = $('#msgInput');
  box.addEventListener('input', () => { autoGrow(box); updateSendState(); });
  box.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendText(); }
  });
  // Keyboard (WhatsApp behaviour): the input bar sits directly above the
  // keyboard and the list shrinks + sticks to the bottom. The viewport meta
  // (interactive-widget=resizes-content) does the resize; this only re-sticks
  // the list when the visible area changes or the field is focused.
  const stickToBottom = () => { const el = listEl(); if (el) el.scrollTop = el.scrollHeight; };
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => setTimeout(stickToBottom, 60));
  }
  box.addEventListener('focus', () => setTimeout(stickToBottom, 250));
  $('#sendBtn').addEventListener('click', sendText);
  $('#chatMenuBtn').addEventListener('click', () => {
    if (confirm('مسح نسخة المحادثة المحفوظة على جهازك؟ الرسائل تبقى محفوظة في السحابة، والرسايل اللي لسه متبعتتش مش هتتمسح.')) {
      localStorage.removeItem(cacheKey());
      const keep = [...S.msgs.values()].filter(m => m._temp);
      S.msgs.clear();
      keep.forEach(m => S.msgs.set(m.id, m));
      render();
      tick();
    }
  });
  $('#emojiBtn').addEventListener('click', () => $('#emojiPop').classList.toggle('show'));
  $('#attachBtn').addEventListener('click', () => $('#photoInput').click());
  $('#photoInput').addEventListener('change', e => { sendPhoto(e.target.files[0]); e.target.value = ''; });
  $('#micBtn').addEventListener('click', toggleRecording);
  $('#recCancel').addEventListener('click', () => stopRecording(false));
  $('#replyCancel').addEventListener('click', () => { S.replyTo = null; updateReplyBar(); });
  $('#emojiPop').innerHTML = PICKER_EMOJIS.map(e => '<button type="button">' + e + '</button>').join('');
  $('#emojiPop').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) { insertEmoji(b.textContent); }
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('#emojiPop') && !e.target.closest('#emojiBtn')) $('#emojiPop').classList.remove('show');
  });

  $('#sheetBackdrop').addEventListener('click', closeSheet);
  $('#lbClose').addEventListener('click', closeLightbox);
  $('#lightbox').addEventListener('click', closeLightbox);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });
  document.querySelectorAll('#sheet .sheet-emojis button').forEach(b => {
    b.addEventListener('click', () => { if (sheetMsgId) { toggleReaction(sheetMsgId, b.dataset.e); closeSheet(); } });
  });
  $('#actReply').addEventListener('click', () => { if (sheetMsgId) setReply(sheetMsgId); closeSheet(); });
  $('#actCopy').addEventListener('click', () => {
    const m = S.msgs.get(sheetMsgId);
    if (m && m.content) navigator.clipboard.writeText(m.content).catch(() => {});
    closeSheet();
  });
  $('#actPin').addEventListener('click', () => { if (sheetMsgId) togglePin(sheetMsgId); closeSheet(); });
  $('#actDelMe').addEventListener('click', () => { if (sheetMsgId) deleteForMe(sheetMsgId); closeSheet(); });
  $('#actDelAll').addEventListener('click', () => { if (sheetMsgId) deleteForEveryone(sheetMsgId); closeSheet(); });

  bindMsgGestures();
  window.addEventListener('online', () => setOnline(true));
  window.addEventListener('offline', () => setOnline(false));
  window.addEventListener('beforeunload', saveCache);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  setOnline(navigator.onLine);
  updateSendState();

  // الجلسة موجودة؟ حمّل الرسائل واشترك في Realtime + polling
  if (S.id) {
    tick();
    subscribeRealtime();
    setInterval(() => { if (!document.hidden) tick(); }, 8000);
    flushOutbox();
  } else {
    // لا جلسة بعد — نعيد المحاولة دوريًا لو الجداول ظهرت (تُنشأ بالتوازي)
    const retry = setInterval(async () => {
      try { await sb('help_chat_sessions?select=id&limit=1', { headers: sbHeaders() }); S.tablesReady = true; render(); clearInterval(retry); } catch (e) { /* ما زالت غير جاهزة */ }
    }, 10000);
  }
  // إعادة محاولة إرسال المعلّق كل 20 ثانية
  setInterval(() => { if (S.online) flushOutbox(); }, 20000);
}

document.addEventListener('DOMContentLoaded', init);
