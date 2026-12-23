// Only for the test project in Apps Script, never part of a version: put this
// under Code.js there, and "TEST fill" writes a text with every kind of mark.
function onOpen() {
  var words = getWords();
  DocumentApp.getUi().createAddonMenu()
    .addItem(words.all, 'tidyFromMenu').addItem(words.selection, 'tidySelectionFromMenu')
    .addSeparator().addItem(words.open, 'showSidebar').addItem(words.help, 'showHelp')
    .addItem('TEST fill', 'fillTest').addItem('TEST add', 'addTest').addItem('TEST picture', 'fillForPicture').addToUi();
}
function fillTest() {
  var body = bodyNow();
  body.appendParagraph('');
  body.clear();
  ['# Opening the café', '', 'Here is a **simple plan** for the *first hour*.【4†source】', '', '## Steps', '',
    '1. **Lights**: switch them on', '   - front room', '   - kitchen', '2. Coffee machine: heat to $93^\\circ$C', '',
    'Wait ten minutes.', '', '3. Count the till with `count_till()`', '',
    '| Task | Owner | Time |', '|:-----|:-----:|-----:|', '| Lights | Sara | **07:30** |', '| Till | Omar | 07:45 |', '',
    '- [ ] Unlock the door', '- [x] Alarm off', '', '> Keep the receipt.', '', '```js', 'if (late) {', '  call("Sara");', '}', '```', '', '---', '',
    '$$', 'x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}', '$$', '', 'See [the guide](https://zavqera.com/guides?utm_source=chatgpt.com).', '',
    '### العربية', '', '- **مهم:** افتح الباب', '- أطفئ الإنذار', '', 'This paragraph is ordinary and stays. It costs $5 and 2 * 3 is 6.'
  ].forEach(function (line, index) { if (index) body.appendParagraph(line); else body.getChild(0).asParagraph().setText(line); });
  ['## A new list', '1. first', '2. second', '', '7. seven has no list'].forEach(function (line) { body.appendParagraph(line); });
  // Real formatting that must survive.
  var real = body.appendParagraph('A real link and real bold beside **new bold** here.').editAsText();
  real.setFontFamily('Georgia').setFontSize(13).setLinkUrl(2, 10, 'https://zavqera.com/tools').setBold(16, 24, true);
  body.appendParagraph('1. one').editAsText().setFontFamily('Georgia').setFontSize(13);
  body.appendParagraph('   1. inner one');
  body.appendParagraph('   2. inner two');
  body.appendParagraph('2. two');
  body.appendParagraph('   1. inner again');
}
/** What the paste box in the sidebar does: adds text below the cursor. */
function addTest() { DocumentApp.getUi().alert(JSON.stringify(addText('## Added\n\nFirst paragraph.\n\nSecond with **bold**.\n\n1. a\n2. b\n3. c\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\nAfter the table.'))); }
/** The text in the store's screenshots. */
function fillForPicture() {
  var body = bodyNow();
  body.appendParagraph('');
  body.clear();
  ['# Opening a small café', '', 'Here is a **six-week plan** for a café with *two people*.', '', '## First steps', '',
    '1. **Budget**: write one page', '   - rent and deposit', '   - coffee machine', '2. **Permits**: ask the city what you need', '3. **Location**: visit three places', '',
    '## Who does what', '', '| Task | Owner | Week |', '|:-----|:------|-----:|', '| Budget | Sara | **1** |', '| Permits | Omar | 2 |', '| Location | Sara | 3 |', '',
    '## Price of a cup', '', '$$', '\\text{Margin} = \\frac{price - cost}{price}', '$$', '',
    '- [x] Choose a name', '- [ ] Order the first beans'
  ].forEach(function (line, index) {
    var paragraph = index ? body.appendParagraph(line) : body.getChild(0).asParagraph();
    if (!index) paragraph.setText(line);
    if (line) paragraph.editAsText().setFontFamily('Arial').setFontSize(11).setBold(false).setForegroundColor('#000000');
  });
}
