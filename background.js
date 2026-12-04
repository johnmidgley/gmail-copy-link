// Keeps the toolbar icon in step with what the Gmail tab reports:
// coloured and clickable when an email is open, grey and disabled otherwise.

const COLOUR_ICON = {
  16: 'icons/icon16.png',
  32: 'icons/icon32.png',
  48: 'icons/icon48.png',
  128: 'icons/icon128.png',
};
const GREY_ICON = {
  16: 'icons/grey16.png',
  32: 'icons/grey32.png',
  48: 'icons/grey48.png',
  128: 'icons/grey128.png',
};

// Disabled everywhere by default; a tab is enabled only when its content
// script says an email is open. Chrome clears the per-tab state when the tab
// navigates to another page, so it falls back to this default.
chrome.runtime.onInstalled.addListener(() => chrome.action.disable());
chrome.runtime.onStartup.addListener(() => chrome.action.disable());

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (!msg || msg.type !== 'availability' || !sender.tab) return;
  const tabId = sender.tab.id;
  const ignore = () => void chrome.runtime.lastError; // tab may have closed

  if (msg.available) {
    chrome.action.enable(tabId, ignore);
    chrome.action.setIcon({ tabId, path: COLOUR_ICON }, ignore);
    chrome.action.setTitle({ tabId, title: 'Copy link to this email' }, ignore);
  } else {
    chrome.action.disable(tabId, ignore);
    chrome.action.setIcon({ tabId, path: GREY_ICON }, ignore);
    chrome.action.setTitle(
      { tabId, title: 'Open an email in Gmail to copy its link' },
      ignore
    );
  }
});
