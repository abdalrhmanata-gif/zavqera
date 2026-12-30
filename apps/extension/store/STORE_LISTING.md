# ZAVQERA browser extension: store listing (Chrome Web Store and Edge Add-ons)

Live:
- Chrome Web Store (since 1 Dec 2026): https://chromewebstore.google.com/detail/ljhcgepihnadgoihfacefknmcoonencn
- Microsoft Edge Add-ons (since 8 Dec 2026): https://microsoftedge.microsoft.com/addons/detail/anbapenbophbpeedjlfehhjbedmmfglh

Version 1.2.0 (30 Dec 2026): the same buttons in Microsoft Copilot (copilot.com). The site is new in the manifest, so Chrome and Edge ask people who already have the extension to allow it once.
Version 1.1.1 (23 Dec 2026): in Gemini the buttons line up with the answer. Nothing else changed.

Upload `apps/extension/dist/zavqera-extension-<version>.zip` (built by `apps/extension/build.sh`).

## Listing
- **Name and summary:** taken from the package, in 52 languages (`tool/messages.txt`; build with `node tool/build-locales.mjs`).
- **Category:** Productivity → Workflow & Planning.
- **Store icon:** `store-icon-128.png`.
- **Screenshots (1280×800):** `screenshot-1-button.png`, `screenshot-2-files.png`, `screenshot-3-checklist.png`.
- **Small promo tile:** `small-promo-tile-440x280.png`.
- **Homepage / website:** https://zavqera.com/extension
- **Support:** hello@zavqera.com
- **Privacy policy:** https://zavqera.com/privacy (section 6a)

## Detailed description
Save an answer from ChatGPT, Microsoft Copilot, Claude or Gemini as a PDF, a Word document or an Excel sheet, with one press under the answer. Free, with no monthly limit and no account.

SAVE ONE ANSWER OR THE WHOLE CHAT
✓ PDF: real text you can search and copy, not a picture
✓ Word: headings, lists, tables, links and code you can keep editing
✓ Excel: each table on its own sheet, and a plan becomes a task sheet with owner, due date and proof
✓ The buttons under an answer save that answer. The toolbar button saves the whole chat.
✓ On any other page, select some text and press the toolbar button

OR TURN A PLAN INTO A CHECKLIST
Press "Turn into checklist" and the plan opens in ZAVQERA as clean steps. Give each step an owner and a due date, tick it off with proof, and share it with one link. You see your steps first, without an account.

PRIVATE BY DESIGN
• Files are made inside your browser. Their text is not sent to us or anyone else.
• The extension reads a page only when you press one of its buttons.
• "Turn into checklist" sends the text to zavqera.com, which shows it to you as steps. Nothing is saved to an account until you press Save.

GOOD TO KNOW
• PDF opens Chrome's own print window: choose "Save as PDF".
• Files end with a small "Made with ZAVQERA" line. Switch it off with one tick before saving a PDF, or delete it in Word and Excel.
• In a very long chat in ChatGPT, Claude or Gemini, scroll through it first, so that the page has loaded every message and all of its code.
• Pictures in a chat are not included.

Right-to-left languages such as Arabic and Hebrew are laid out from right to left.

ZAVQERA is an independent product. It is not affiliated with OpenAI, Microsoft, Anthropic or Google.

## Privacy practices tab (Chrome)
- **Single purpose:** Take an AI assistant's answer, or text the user selects, out of the page in a form the user can work with: a PDF, Word or Excel file, or a checklist.
- **activeTab:** Reads the text the user selected on the current page, only when the user opens the toolbar window or uses the right-click menu item.
- **scripting:** Used with activeTab to read the selection with its headings, lists and tables. Runs only on the user's click.
- **contextMenus:** Adds the "Turn selection into a checklist" item.
- **Host access (content script on chatgpt.com, chat.openai.com, claude.ai, gemini.google.com, copilot.com):** Shows the buttons under answers. Text is read only when a button is pressed or the toolbar window is opened.
- **Remote code:** No. All code is in the package.
- **Data usage:**
  - Collected: "Website content", only the answer or selection the user chooses to turn into a checklist, and only when they click. It is passed to zavqera.com to show the steps. Files are made on the user's device and not sent anywhere.
  - Not sold, not used for anything else, not used for creditworthiness.
  - The owner ticks all three certifications.

## Owner steps
1. Go to https://chrome.google.com/webstore/devconsole.
   - Sign in with zavqera@gmail.com.
   - Pay the one-time US$5 fee.
   - Verify the email, and set "Publisher name" to ZAVQERA.
2. **New item** → upload the zip.
   - Fill the Store listing and Privacy practices tabs from this file.
   - Distribution: Public, all regions.
3. Submit for review.
4. Do the same at https://partner.microsoft.com/dashboard/microsoftedge (free) with the same zip and text.
5. When approved, tell Claude the store URLs. They go in `apps/web/lib/extension.mjs`, and /extension then shows "Add to Chrome".
