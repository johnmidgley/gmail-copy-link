// Runs in the Gmail tab. Works out which conversation is open (Gmail does not
// put it in the address bar in split view), tells the background script
// whether a link can be made, and hands the link to the popup on request.

(() => {
  const isVisible = (el) =>
    !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);

  const HEX = /^[0-9a-f]{8,}$/i;

  // The open conversation's ID, as the hex form Gmail accepts in URLs.
  function findThreadId() {
    // The subject heading of the open conversation carries the thread ID.
    const headings = document.querySelectorAll(
      'h2[data-legacy-thread-id], h2[data-thread-perm-id]'
    );
    for (const el of headings) {
      if (!isVisible(el)) continue;
      const legacy = el.getAttribute('data-legacy-thread-id') || '';
      if (HEX.test(legacy)) return legacy;
      const perm = /^thread-f:(\d+)$/.exec(
        el.getAttribute('data-thread-perm-id') || ''
      );
      if (perm) return BigInt(perm[1]).toString(16);
    }

    // Fallback: the first visible message of the open conversation.
    for (const el of document.querySelectorAll('[data-legacy-message-id]')) {
      if (!isVisible(el)) continue;
      const id = el.getAttribute('data-legacy-message-id') || '';
      if (HEX.test(id)) return id;
    }
    return null;
  }

  function buildLink() {
    const base = location.origin + location.pathname; // .../mail/u/0/
    const id = findThreadId();
    if (id) {
      // "All Mail" finds the conversation whatever label it is under, but it
      // leaves out spam and trash, so keep those two as they are.
      const view = /^#(spam|trash)\b/.exec(location.hash);
      return `${base}#${view ? view[1] : 'all'}/${id}`;
    }
    // Without split view the address bar already holds a link to the email.
    const last = location.hash.split('?')[0].split('/').pop() || '';
    if (
      location.hash.includes('/') &&
      (/^[0-9a-f]{16}$/i.test(last) || /^[A-Z][A-Za-z]{20,}$/.test(last))
    ) {
      return location.href;
    }
    return null;
  }

  let lastAvailable = null;

  function report() {
    const available = buildLink() !== null;
    if (available === lastAvailable) return;
    lastAvailable = available;
    try {
      chrome.runtime.sendMessage({ type: 'availability', available }, () => {
        void chrome.runtime.lastError;
      });
    } catch (e) {
      // The extension was reloaded or removed; this copy of the script is
      // orphaned until the tab is reloaded.
      observer.disconnect();
    }
  }

  let timer = null;
  function scheduleReport() {
    clearTimeout(timer);
    timer = setTimeout(report, 200);
  }

  const observer = new MutationObserver(scheduleReport);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('hashchange', scheduleReport);

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg && msg.type === 'get-link') {
      sendResponse({ url: buildLink() });
    }
  });

  report();
})();
