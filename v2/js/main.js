// Mahidol x Harvard Hackathon — Thailand Hub landing page, v2 ("Official programme")
// Progressive enhancement only: every section is readable without this file.

const APPLY_URL = 'https://airtable.com/appNA0PjzuuL7gcjs/pagyDjANA7F1fJYcV/form';
const registrationConfig = document.querySelector('[data-registration-config]');
const REGISTRATION_OPEN_AT = Date.parse(registrationConfig?.dataset.registrationOpenAt ?? '');
const serverNowSeconds = Number(registrationConfig?.dataset.registrationServerNow);
const serverClockStartedAt = performance.now();
const registrationNow = () => Number.isFinite(serverNowSeconds) && serverNowSeconds > 0
  ? serverNowSeconds * 1000 + performance.now() - serverClockStartedAt
  : Date.now();

// 9 Apr 2027, 08:00 Bangkok (UTC+7)
const HACKATHON_START_UTC = Date.UTC(2027, 3, 9, 1, 0, 0);
const MS_PER_DAY = 86400000;

// The page language comes from <html lang>: v2/index.html is Thai, v2/en/index.html is English.
const LANG = document.documentElement.lang === 'en' ? 'en' : 'th';
const STRINGS = {
  th: {
    cta: { label: 'สมัครเข้าร่วม', short: 'สมัคร', note: 'เปิดรับสมัครแล้ว', status: 'เปิดรับสมัครแล้ว' },
    countdown: (days) => `อีก ${days} วันถึงวันแข่งขัน 9–10 เมษายน 2570`,
    stepStatus: 'สถานะ: ', stepNow: 'ช่วงปัจจุบัน', stepNext: 'ลำดับถัดไป',
    tickerPause: 'หยุด', tickerPlay: 'เล่น', tickerPauseLabel: 'หยุดแถบข้อความเลื่อน', tickerPlayLabel: 'เล่นแถบข้อความเลื่อน',
  },
  en: {
    cta: { label: 'Apply now', short: 'Apply', note: 'Applications are open', status: 'Open' },
    countdown: (days) => `${days} days until the hackathon on 9–10 April 2027`,
    stepStatus: 'Status: ', stepNow: 'Current stage', stepNext: 'Up next',
    tickerPause: 'Pause', tickerPlay: 'Play', tickerPauseLabel: 'Pause the scrolling text', tickerPlayLabel: 'Play the scrolling text',
  },
}[LANG];

// The closed HTML is the no-JS fallback. WordPress exports a server timestamp into the config element;
// the static page falls back to the visitor's clock.
function applyCta() {
  const open = Number.isFinite(REGISTRATION_OPEN_AT) && registrationNow() >= REGISTRATION_OPEN_AT;
  document.documentElement.classList.toggle('is-registration-open', open);
  if (!open) {
    const remaining = REGISTRATION_OPEN_AT - registrationNow();
    if (remaining > 0) setTimeout(applyCta, Math.min(remaining, 2147483647));
    return;
  }
  const cta = { href: APPLY_URL, ...STRINGS.cta };
  // data-cta="label|short" become links with labels in the page language; data-cta-note / data-reg-status get the status text
  document.querySelectorAll('[data-cta]').forEach((el) => {
    el.href = cta.href;
    el.removeAttribute('lang');
    el.textContent = cta[el.dataset.cta];
  });
  document.querySelectorAll('[data-cta-note]').forEach((el) => { el.textContent = cta.note; });
  // v2 only: the fact sheet's status row follows the same switch
  document.querySelectorAll('[data-reg-status]').forEach((el) => { el.textContent = cta.status; });
}

// ---- Countdown: four tabular numerals, aria-hidden; screen readers get one static sentence ----
const pad = (n, len = 2) => String(n).padStart(len, '0');

function splitRemaining(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

function setupCountdown() {
  const box = document.querySelector('[data-countdown]');
  if (!box) return;
  const remaining = HACKATHON_START_UTC - Date.now();
  if (remaining <= 0) return; // after the start the no-JS date fallback is the right thing to show

  const grid = box.querySelector('.countdown__grid');
  const cells = {};
  grid.querySelectorAll('[data-unit]').forEach((el) => { cells[el.dataset.unit] = el; });
  const text = box.querySelector('[data-countdown-text]');
  if (text) text.textContent = STRINGS.countdown(Math.ceil(remaining / MS_PER_DAY));

  const render = () => {
    const t = splitRemaining(HACKATHON_START_UTC - Date.now());
    cells.d.textContent = pad(t.d, 3);
    cells.h.textContent = pad(t.h);
    cells.m.textContent = pad(t.m);
    cells.s.textContent = pad(t.s);
  };
  // Reduced motion: no per-second ticking. Drop the seconds cell and refresh once a minute.
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) cells.s.parentElement.hidden = true;
  render();
  grid.hidden = false;
  box.classList.add('is-live');
  setInterval(render, reduce ? 60000 : 1000);
}

// ---- Pathway: badge the first stage that hasn't ended ----
const bangkokEndOfDay = (isoDate) => Date.parse(`${isoDate}T23:59:59+07:00`);

// Same rule as the main site: "current stage" once it has started, otherwise "up next".
// A stage starts when the previous one ends; the first stage carries its own data-start.
function markCurrentStep(nowMs) {
  const rows = [...document.querySelectorAll('.route__row[data-end]')];
  const i = rows.findIndex((el) => bangkokEndOfDay(el.dataset.end) >= nowMs);
  rows.forEach((el, j) => { if (i < 0 || j < i) el.classList.add('is-past'); });
  if (i < 0) return;
  const current = rows[i];
  const startMs = i > 0 ? bangkokEndOfDay(rows[i - 1].dataset.end) : Date.parse(`${current.dataset.start}T00:00:00+07:00`);
  const started = startMs <= nowMs;
  current.classList.add('is-now');
  if (started) current.setAttribute('aria-current', 'step');
  const status = current.querySelector('.route__status');
  if (status) {
    const label = document.createElement('span');
    label.className = 'sr-only';
    label.textContent = STRINGS.stepStatus;
    status.append(label, started ? STRINGS.stepNow : STRINGS.stepNext);
  }
}

// ---- Count-ups: without JS, IntersectionObserver, or with reduced motion, numbers keep their HTML value ----
const COUNT_UP_MS = 1200;

function countUp(el, target) {
  const start = performance.now();
  const tick = (t) => {
    const p = Math.min(1, (t - start) / COUNT_UP_MS);
    el.textContent = Math.round(target * (1 - (1 - p) ** 3)).toLocaleString('en-US');
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function setupCountUps() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => {
      io.unobserve(e.target);
      countUp(e.target.querySelector('[data-count-visual]'), Number(e.target.dataset.count));
    });
  }, { threshold: 0.6 });
  // The real figure stays in the DOM for screen readers; only an aria-hidden copy animates from 0.
  document.querySelectorAll('[data-count]').forEach((el) => {
    const real = document.createElement('span');
    real.className = 'sr-only';
    real.textContent = el.textContent;
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    visual.dataset.countVisual = '';
    visual.textContent = '0';
    el.replaceChildren(real, visual);
    io.observe(el);
  });
}

// ---- Nav: collapses only once JS runs, so the no-JS page keeps the full nav ----
function setupNavToggle() {
  const header = document.querySelector('.site-header');
  const toggle = header && header.querySelector('.nav-toggle');
  if (!toggle) return;
  const setOpen = (open) => {
    header.classList.toggle('is-nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  header.classList.add('has-nav-toggle');
  setOpen(false);
  toggle.addEventListener('click', () => setOpen(!header.classList.contains('is-nav-open')));
  header.querySelectorAll('.main-nav a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-nav-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
}

// ---- Mobile CTA bar: tucked away while the hero CTA is on screen. Without JS it simply stays visible ----
function setupMobileBar() {
  const bar = document.querySelector('.m-bar');
  const heroCta = document.querySelector('[data-hero-cta]');
  if (!bar || !heroCta || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entry]) => {
    bar.classList.toggle('is-tucked', entry.isIntersecting);
  }).observe(heroCta);
}

// ---- Keyword strip: it only moves once JS can also offer a pause button (WCAG 2.2.2) ----
function setupTicker() {
  const ticker = document.querySelector('[data-ticker]');
  if (!ticker || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'ticker__toggle';
  const setRunning = (running) => {
    ticker.classList.toggle('is-running', running);
    button.textContent = running ? STRINGS.tickerPause : STRINGS.tickerPlay;
    button.setAttribute('aria-label', running ? STRINGS.tickerPauseLabel : STRINGS.tickerPlayLabel);
  };
  button.addEventListener('click', () => setRunning(!ticker.classList.contains('is-running')));
  ticker.append(button);
  setRunning(true);
}

applyCta();
setupNavToggle();
setupTicker();
setupMobileBar();
setupCountdown();
markCurrentStep(Date.now());
setupCountUps();
