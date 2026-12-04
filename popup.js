// Opens when the toolbar icon is clicked: asks the Gmail tab for the link,
// copies it, confirms, and closes itself.

const statusEl = document.getElementById('status');
const urlEl = document.getElementById('url');

function fail(text) {
  statusEl.textContent = text;
  statusEl.classList.add('error');
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    const box = document.createElement('textarea');
    box.value = text;
    document.body.appendChild(box);
    box.select();
    const ok = document.execCommand('copy');
    box.remove();
    return ok;
  }
}

async function main() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return fail('No active tab.');

  let reply;
  try {
    reply = await chrome.tabs.sendMessage(tab.id, { type: 'get-link' });
  } catch (e) {
    return fail('Reload the Gmail tab, then try again.');
  }
  if (!reply || !reply.url) return fail('No email is open.');

  if (await copy(reply.url)) {
    statusEl.textContent = 'Link copied';
    urlEl.textContent = reply.url;
    setTimeout(() => window.close(), 1200);
  } else {
    fail('Could not copy. Here is the link:');
    urlEl.textContent = reply.url;
  }
}

main();
