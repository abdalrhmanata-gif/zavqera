// The toolbar icon opens the panel in To Do. On any other page, and in a To Do
// tab that was open before the extension was added, it opens To Do.
const TO_DO = "https://to-do.live.com/tasks/";
const openToDo = () => chrome.tabs.create({ url: TO_DO });

chrome.action.onClicked.addListener(async (tab) => {
  try {
    await chrome.tabs.sendMessage(tab.id, "open-panel");
  } catch {
    openToDo();
  }
});
chrome.runtime.onInstalled.addListener(({ reason }) => { if (reason === "install") openToDo(); });
