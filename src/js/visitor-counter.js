import { API_URLS } from '../config.js';

const CACHE_KEY = 'crc_visitor_views';

async function initVisitorCounter() {
  const cached = sessionStorage.getItem(CACHE_KEY);
  if (cached !== null) {
    updateCounterDisplay(Number(cached));
    return;
  }

  try {
    // Count once per browser tab session; later page navigations reuse the cache.
    const response = await fetch(`${API_URLS.visitor}?increment=1`, { method: 'GET' });
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    const data = await response.json();
    const views = Number(data.views);
    if (!Number.isFinite(views) || views <= 0) {
      throw new Error('Visitor API returned no count');
    }
    sessionStorage.setItem(CACHE_KEY, String(views));
    updateCounterDisplay(views);
  } catch (error) {
    // Leave the counter hidden rather than showing a wrong number.
    console.error('Error updating visitor counter:', error);
  }
}

function updateCounterDisplay(count) {
  document.querySelectorAll('[data-visitor-count]').forEach((el) => {
    el.textContent = count.toLocaleString();
  });
  document.querySelectorAll('[data-visitor-block]').forEach((el) => {
    el.hidden = false;
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initVisitorCounter);
} else {
  initVisitorCounter();
}
