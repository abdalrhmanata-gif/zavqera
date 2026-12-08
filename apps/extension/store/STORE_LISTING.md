# ZAVQERA browser extension: store listing (Chrome Web Store and Edge Add-ons)

Live:
- Chrome Web Store (since 1 Dec 2026): https://chromewebstore.google.com/detail/ljhcgepihnadgoihfacefknmcoonencn
- Microsoft Edge Add-ons (since 8 Dec 2026): https://microsoftedge.microsoft.com/addons/detail/anbapenbophbpeedjlfehhjbedmmfglh

Upload `apps/extension/dist/zavqera-extension-<version>.zip` (built by `apps/extension/build.sh`).

## Listing
- **Name:** taken from the package in each language ("ZAVQERA – Turn AI plans into checklists").
- **Summary:** taken from the package (`extDescription`).
- **Category:** Productivity → Workflow & Planning.
- **Language:** English. The package also carries Arabic, Spanish, French, German and Norwegian.
- **Store icon:** `store-icon-128.png`.
- **Screenshots (1280×800):** `screenshot-1-button.png`, `screenshot-2-checklist.png`, `screenshot-3-any-text.png`.
- **Small promo tile:** `small-promo-tile-440x280.png`.
- **Homepage / website:** https://zavqera.com/extension
- **Support:** hello@zavqera.com
- **Privacy policy:** https://zavqera.com/privacy (section 6a)

## Detailed description
ChatGPT, Claude and Gemini write great plans. Then the plan gets lost in the chat.

ZAVQERA adds one quiet button under each answer: "Turn into checklist". Press it and the plan opens in ZAVQERA as clean steps. Numbers, bullets and the assistant's chatter are taken out, and the plan keeps its name.

From there:
✓ Give each step an owner on your team and a due date
✓ Mark steps done with proof: a note or a link anyone can check
✓ See what is late at a glance
✓ Share the plan with one link

It works with ChatGPT, Claude and Gemini. On any other page, select a plan, right-click and choose "Turn selection into a ZAVQERA checklist". You can also select text and press the toolbar button.

You see your steps first, without an account. You only sign up (free, no card) when you want to save them.

PRIVATE BY DESIGN
• The extension reads an answer only when you press its button or use its menu.
• It has no server of its own, keeps no history, and stores nothing in your browser.
• The text travels to zavqera.com after "#" in the address, a part browsers never send to a server. Nothing is saved until you press Save.

Available in English, العربية, Español, Français, Deutsch and Norsk.

ZAVQERA is an independent product. It is not affiliated with OpenAI, Anthropic or Google.

## Privacy practices tab (Chrome)
- **Single purpose:** Turn an AI assistant's answer, or text the user selects, into a checklist in ZAVQERA when the user asks for it.
- **activeTab:** Reads the text the user selected on the current page, only when the user clicks the toolbar button or the right-click menu item.
- **scripting:** Used with activeTab to read the selection with its line breaks; the context menu's own copy drops them, and each line is a step. Runs only on the user's click.
- **contextMenus:** Adds the "Turn selection into a ZAVQERA checklist" item.
- **Host access (content script on chatgpt.com, chat.openai.com, claude.ai, gemini.google.com):** Shows the "Turn into checklist" button under answers. Text is read only when the button is pressed.
- **Remote code:** No. All code is in the package.
- **Data usage:**
  - Collected: "Website content", only the answer or selection the user chooses to send, and only when they click. It is sent to zavqera.com to show the steps.
  - Not sold, not used for anything else, not used for creditworthiness.
  - Tick all three certifications.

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
