// Only for the test project in Apps Script, never part of a version: put this
// under Code.js there, and "TEST fill" writes a text with every kind of mark.
function onOpen() {
  var words = getWords();
  DocumentApp.getUi().createAddonMenu()
    .addItem(words.all, 'tidyFromMenu').addItem(words.selection, 'tidySelectionFromMenu')
    .addSeparator().addItem(words.open, 'showSidebar').addItem(words.help, 'showHelp')
    .addItem('TEST fill', 'fillTest').addItem('TEST looks', 'looksTest').addToUi();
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
  // Real formatting that must survive.
  var real = body.appendParagraph('A real link and real bold beside **new bold** here.').editAsText();
  real.setFontFamily('Georgia').setFontSize(13).setLinkUrl(2, 10, 'https://zavqera.com/tools').setBold(16, 24, true);
  body.appendParagraph('1. one').editAsText().setFontFamily('Georgia').setFontSize(13);
  body.appendParagraph('   1. inner one');
  body.appendParagraph('   2. inner two');
  body.appendParagraph('2. two');
  body.appendParagraph('   1. inner again');
}
function looksTest() {
  var body = bodyNow();
  for (var at = 0; at < body.getNumChildren(); at += 1) {
    var child = body.getChild(at);
    if (child.getText && child.getText().indexOf('A real link') === 0) {
      var source = looksOf([child]);
      DocumentApp.getUi().alert(JSON.stringify(child.editAsText().getTextAttributeIndices()) + JSON.stringify(source).slice(0, 1500));
      return;
    }
  }
}
