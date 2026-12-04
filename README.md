# Gmail Copy Email Link

A Chrome extension that copies a direct link to the email you are viewing in
Gmail. It works in split view, where Gmail does not put the email in the
address bar.

## Install

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose this folder.
3. Pin the extension so its icon is visible.
4. Reload any Gmail tab that was already open.

## Use

Open an email, then click the toolbar icon or press `Alt+Shift+L`. A popup
confirms that the link was copied.

The icon is blue when a link can be copied. It is grey and disabled on pages
other than Gmail, and on Gmail when no email is open.

Links look like `https://mail.google.com/mail/u/0/#all/18c5a2b3d4e5f6a7`. They
point at the conversation in All Mail, so they keep working after the email is
archived or relabelled. A link opens only for someone who has the email in
their own mailbox.

## How it works

- `content.js` runs in the Gmail tab, reads the open conversation's ID from
  the page, and reports whether a link can be made.
- `background.js` enables or disables the toolbar icon for that tab.
- `popup.html` and `popup.js` fetch the link from the tab and copy it.
