/**
 * Live page view counter. Each page counts once per browser tab, so a refresh
 * adds nothing. The number is then re-read while the page is on screen, so new
 * views roll in. Pages in public/ use public/count-page.js, with the same rule.
 * If the API gives no number, the counter stays hidden.
 */
import { API_URLS } from '../config.js';

const CACHE_KEY = 'crc_visitor_views';
const COUNTED_KEY = 'crc_counted_pages';
const REFRESH_MS = 30_000;
const MAX_REFRESHES = 40; // a tab left open for hours stops asking after 20 minutes

const counters = document.querySelectorAll('[data-visitor-count]');
const blocks = document.querySelectorAll('[data-visitor-block]');
let shown = null;

async function requestViews({ countVisit = false } = {}) {
  const response = await fetch(`${API_URLS.visitor}${countVisit ? '?increment=1' : ''}`);
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
  const views = Number((await response.json()).views);
  if (!Number.isFinite(views) || views <= 0) throw new Error('Visitor API returned no count');
  return views;
}

/** Pages this tab has already counted. "/" and "/index.html" are the same page. */
const thisPage = window.location.pathname.replace(/\/(index\.html)?$/, '/');

function countedPages() {
  try {
    return JSON.parse(sessionStorage.getItem(COUNTED_KEY)) || [];
  } catch {
    return [];
  }
}

/** Each digit is a 0-9 strip (see .odometer in _chrome.scss) that rolls to its value. */
function buildCounter(element, text) {
  const spoken = document.createElement('span');
  spoken.className = 'sr-only';
  const odometer = document.createElement('span');
  odometer.className = 'odometer';
  odometer.setAttribute('aria-hidden', 'true');
  for (const character of text) {
    const part = document.createElement('span');
    if (/\d/.test(character)) part.className = 'odometer__digit';
    else part.textContent = character;
    odometer.append(part);
  }
  element.replaceChildren(spoken, odometer);
}

function show(views, { roll = true } = {}) {
  if (views === shown) return;
  const text = views.toLocaleString('en-US');
  const digits = text.replace(/\D/g, '');

  counters.forEach((element) => {
    if (element.querySelectorAll('.odometer__digit').length !== digits.length) {
      buildCounter(element, text);
      if (roll) element.getBoundingClientRect(); // start from zeros, so the number rolls in
    }
    element.querySelector('.sr-only').textContent = text;
    element.querySelectorAll('.odometer__digit').forEach((digit, index) => {
      digit.style.setProperty('--digit', digits[index]);
    });
  });
  blocks.forEach((block) => {
    block.hidden = false;
    // Ping the dot when someone new arrives while the page is open.
    if (shown !== null && views > shown) {
      block.classList.remove('has-new-visit');
      block.getBoundingClientRect();
      block.classList.add('has-new-visit');
    }
  });
  shown = views;
  sessionStorage.setItem(CACHE_KEY, String(views));
}

function keepLive() {
  let refreshes = 0;
  let timer = null;

  const refresh = async () => {
    refreshes += 1;
    try {
      show(await requestViews());
    } catch {
      // Keep the last real number and try again next time.
    }
    schedule();
  };
  const schedule = () => {
    clearTimeout(timer);
    if (!document.hidden && refreshes < MAX_REFRESHES) timer = setTimeout(refresh, REFRESH_MS);
  };
  document.addEventListener('visibilitychange', schedule);
  schedule();
}

async function initVisitorCounter() {
  if (!counters.length) return;
  const cached = Number(sessionStorage.getItem(CACHE_KEY));
  if (cached > 0) show(cached, { roll: false }); // already seen on an earlier page
  try {
    const counted = countedPages();
    const countVisit = !counted.includes(thisPage);
    show(await requestViews({ countVisit }));
    if (countVisit) sessionStorage.setItem(COUNTED_KEY, JSON.stringify([...counted, thisPage]));
  } catch (error) {
    console.error('Error updating visitor counter:', error);
  }
  keepLive();
}

initVisitorCounter();
