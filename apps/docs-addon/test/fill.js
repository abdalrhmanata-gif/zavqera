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
function looksTest() {
  var A = DocumentApp.Attribute, G = DocumentApp.GlyphType, body = bodyNow(), out = [];
  body.appendParagraph(''); body.clear();
  function see(name, el) { var t = el.editAsText(); out.push(name + ' ' + JSON.stringify(t.getTextAttributeIndices()) + ' link:' + t.getLinkUrl(3) + ' bold:' + t.isBold(17) + ' font:' + t.getFontFamily(3)); }
  var src = body.appendParagraph('A real link and real bold beside **new bold** here.');
  src.editAsText().setFontFamily('Georgia').setLinkUrl(2, 10, 'https://zavqera.com/tools').setBold(16, 24, true);
  see('src', src);
  var p = body.appendParagraph('A real link and real bold beside'); var o = {}; o[A.LINK_URL] = 'https://zavqera.com/tools'; p.editAsText().setAttributes(2, 10, o); see('linkonly', p);
  o = {}; o[A.BOLD] = true; p.editAsText().setAttributes(16, 24, o); see('+bold', p);
  p = body.appendParagraph(''); writeRuns(p, TidyParser.inline(src.getText()).runs, looksOf([src])); see('writeRuns', p);
  p = body.insertParagraph(1, ''); writeRuns(p, TidyParser.inline(src.getText()).runs, looksOf([src])); see('inserted', p);
  p.setAlignment(null); see('align', p); 
  var a = body.appendListItem('num'); a.setGlyphType(G.NUMBER);
  var gap = body.appendParagraph(''); var b = body.insertListItem(body.getNumChildren(), 'sub'); gap.removeFromParent();
  out.push('same list ' + (a.getListId() === b.getListId()) + ' ' + b.getGlyphType()); b.setNestingLevel(1); out.push('nest ' + b.getGlyphType()); b.setGlyphType(G.HOLLOW_BULLET); out.push('glyph ' + b.getGlyphType() + ' a ' + a.getGlyphType());
  var c = body.appendListItem('num2'); c.setListId(a); c.setNestingLevel(0); out.push('c ' + c.getGlyphType()+' b '+b.getGlyphType());
  b.setGlyphType(G.HOLLOW_BULLET); out.push('again c ' + c.getGlyphType() + ' b ' + b.getGlyphType() + ' a ' + a.getGlyphType());
  DocumentApp.getUi().alert(out.join('\n'));
}
