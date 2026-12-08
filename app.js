'use strict';

/* ---------- Mälu (localStorage võib puududa või visata) ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('tahvlid.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('tahvlid.' + k, JSON.stringify(v)); } catch {} }
};

const track = document.getElementById('track');
const dotsEl = document.getElementById('dots');
const titleEl = document.getElementById('title');
var slides = [];        // kõik DOM-is olevad (k.a lõputu karusselli koopiad)
var real = [];          // päris tahvlid
let current = 0;        // päris tahvli indeks

/* ---------- Laadimine ---------- */
async function init() {
  const reg = await (await fetch('tahvlid.json')).json();
  for (const t of reg.tahvlid) {
    const html = await (await fetch(t.fail)).text();
    const slide = document.createElement('section');
    slide.className = 'slide';
    slide.dataset.id = t.id;
    slide.innerHTML = '<div class="card">' + html + '</div>';
    track.append(slide);
    dotsEl.append(document.createElement('i'));
  }
  real = [...track.children];
  if (real.length > 1) {                       // lõputu karussell: koopiad mõlemasse otsa
    const head = real[real.length - 1].cloneNode(true), tail = real[0].cloneNode(true);
    head.dataset.clone = tail.dataset.clone = '1';
    track.prepend(head); track.append(tail);
  }
  slides = [...track.children];

  void track.offsetHeight;            // paneb fondid laadima
  await document.fonts.ready;
  fitAll();

  const last = store.get('last', null);
  const idx = Math.max(0, real.findIndex(s => s.dataset.id === last));
  current = idx;
  track.scrollLeft = domOf(idx) * track.clientWidth;
  render();
  showChrome(3500);
}

/* ---------- Kirja sobitamine ---------- */
const looping = () => real.length > 1;
function domOf(i) { return looping() ? i + 1 : i; }
function realOf(d) { const n = real.length; return looping() ? ((d - 1) % n + n) % n : d; }
function tahvelOf(slide) { return slide.querySelector('.tahvel'); }

function fit(slide) {
  const t = tahvelOf(slide);
  const box = t.querySelector('.box'), text = t.querySelector('.text');
  let lo = 4, hi = 800;
  while (hi - lo > 0.5) {
    const mid = (lo + hi) / 2;
    text.style.fontSize = mid + 'px';
    if (text.scrollHeight <= box.clientHeight && text.scrollWidth <= box.clientWidth) lo = mid; else hi = mid;
  }
  slide._max = lo;
  applyScale(slide);
}

function defaultScale(slide) { return Math.round(100 * (parseFloat(tahvelOf(slide).dataset.scale) || 1)); }
function scaleOf(slide) { return store.get('scale.' + slide.dataset.id, defaultScale(slide)); }

function applyScale(slide) {   // kehtib ka sama tahvli koopiale
  for (const s of slides) if (s.dataset.id === slide.dataset.id && s._max) {
    tahvelOf(s).querySelector('.text').style.fontSize = (s._max * scaleOf(s) / 100) + 'px';   // ≤ 100% → mahub alati
  }
}

function fitAll() { slides.forEach(fit); }

let rt;
addEventListener('resize', () => {
  clearTimeout(rt);
  rt = setTimeout(() => { const i = current; fitAll(); track.scrollLeft = domOf(i) * track.clientWidth; render(); }, 120);
});

/* ---------- Karusselli efekt ---------- */
let raf = 0, saveT;
function render() {
  const w = track.clientWidth, x = track.scrollLeft;
  slides.forEach((s, i) => {
    const d = Math.max(-1, Math.min(1, (i * w - x) / w));
    const a = Math.abs(d);
    const c = s.firstElementChild;
    c.style.transform = `translateX(${d * -6}%) scale(${1 - 0.14 * a})`;
    c.style.opacity = 1 - 0.45 * a;
    c.style.borderRadius = (a * 36) + 'px';
  });
  const i = realOf(Math.max(0, Math.min(slides.length - 1, Math.round(x / w))));
  if (i !== current || !titleEl.textContent) {
    current = i;
    titleEl.textContent = tahvelOf(real[current]).dataset.title || '';
    [...dotsEl.children].forEach((d, k) => d.classList.toggle('on', k === current));
  }
}
track.addEventListener('scroll', () => {
  if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); });
  showChrome(1800);
  clearTimeout(saveT);
  saveT = setTimeout(() => store.set('last', real[current].dataset.id), 300);
  if (!('onscrollend' in window)) { clearTimeout(settleT); settleT = setTimeout(settle, 180); }
}, { passive: true });

/* Kui jõudsime koopiale, hüppame märkamatult päris tahvlile */
let settleT;
function settle() {
  if (!looping()) return;
  const w = track.clientWidth, d = Math.round(track.scrollLeft / w);
  if (d === 0) track.scrollLeft = real.length * w;
  else if (d === slides.length - 1) track.scrollLeft = w;
  render();
}
track.addEventListener('scrollend', settle);

/* ---------- Ülekate: puuduta, et näha ---------- */
let chromeT;
function showChrome(ms) {
  document.body.classList.add('ui');
  clearTimeout(chromeT);
  chromeT = setTimeout(() => document.body.classList.remove('ui'), ms);
}
track.addEventListener('click', () => {
  if (document.body.classList.contains('ui')) { clearTimeout(chromeT); document.body.classList.remove('ui'); }
  else showChrome(4000);
});

/* ---------- Seaded ---------- */
const sheet = document.getElementById('sheet');
const scaleIn = document.getElementById('scale');
const scaleOut = document.getElementById('scaleOut');
const wakeIn = document.getElementById('wake');
const wakeNote = document.getElementById('wakeNote');

document.getElementById('gear').addEventListener('click', () => {
  const s = real[current];
  document.getElementById('sheetTitle').textContent = tahvelOf(s).dataset.title || '';
  scaleIn.value = scaleOf(s);
  scaleOut.textContent = scaleIn.value + '%';
  wakeIn.checked = store.get('wake', false);
  sheet.hidden = false;
  clearTimeout(chromeT);
});
sheet.addEventListener('click', e => { if (e.target.hasAttribute('data-close')) { sheet.hidden = true; showChrome(1500); } });

scaleIn.addEventListener('input', () => {
  const s = real[current];
  store.set('scale.' + s.dataset.id, +scaleIn.value);
  scaleOut.textContent = scaleIn.value + '%';
  applyScale(s);
});
document.getElementById('scaleReset').addEventListener('click', () => {
  const s = real[current];
  try { localStorage.removeItem('tahvlid.scale.' + s.dataset.id); } catch {}
  scaleIn.value = defaultScale(s);
  scaleOut.textContent = scaleIn.value + '%';
  applyScale(s);
});

/* ---------- Hoia ekraan sees (Wake Lock) ---------- */
let lock = null;
async function applyWake() {
  const on = store.get('wake', false);
  if (!('wakeLock' in navigator)) {
    wakeNote.textContent = on ? 'See brauser ei toeta ekraani sees hoidmist.' : '';
    return;
  }
  wakeNote.textContent = '';
  if (on && document.visibilityState === 'visible' && !lock) {
    try {
      lock = await navigator.wakeLock.request('screen');
      lock.addEventListener('release', () => { lock = null; });
    } catch (e) { wakeNote.textContent = 'Ekraani ei õnnestunud sees hoida (' + e.name + ').'; }
  } else if (!on && lock) {
    lock.release(); lock = null;
  }
}
wakeIn.addEventListener('change', () => { store.set('wake', wakeIn.checked); applyWake(); });
document.addEventListener('visibilitychange', applyWake);
applyWake();

/* ---------- Võrguühenduseta töö ---------- */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

init();
