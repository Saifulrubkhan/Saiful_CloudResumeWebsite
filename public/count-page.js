/*
 * Page count for the standalone pages in public/, which do not load the site's own scripts.
 * Same rule as src/js/visitor-counter.js: each page counts once per tab, so a refresh adds nothing.
 * It sends one bare request. Nothing from the page goes with it.
 */
(() => {
  if (!/(^|\.)khansaiful\.com$/.test(location.hostname)) return; // not on a local or copied version
  const KEY = 'crc_counted_pages';
  const page = location.pathname.replace(/\/(index\.html)?$/, '/');
  let counted = [];
  try {
    counted = JSON.parse(sessionStorage.getItem(KEY)) || [];
  } catch { /* storage is off: count the page anyway */ }
  if (counted.includes(page)) return;
  fetch('https://lqwo3tc3q5.execute-api.us-east-1.amazonaws.com/prod/api/visitor?increment=1')
    .then((response) => {
      if (response.ok) sessionStorage.setItem(KEY, JSON.stringify([...counted, page]));
    })
    .catch(() => {}); // the page works the same without the count
})();
