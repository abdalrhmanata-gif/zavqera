// Tidy Paste, a Google Docs add-on by ZAVQERA. What it does to the document.
//
// It may only touch the document it is opened in (documents.currentonly), and
// it sends nothing anywhere: there is no network permission in its manifest.
// Parser.js decides what a line is; this file finds the lines and writes them.

var MONO = 'Roboto Mono';
var SHADE = '#f1f3f4';
var LINE = '#c4c7c5';

function onInstall(e) { onOpen(e); }

/** Runs without permissions when another document opens, so it only adds the menu. */
function onOpen() {
  var words = getWords();
  DocumentApp.getUi().createAddonMenu()
    .addItem(words.all, 'tidyFromMenu').addItem(words.selection, 'tidySelectionFromMenu')
    .addSeparator().addItem(words.open, 'showSidebar').addItem(words.help, 'showHelp').addToUi();
}

function getWords() {
  var locale = '';
  try { locale = Session.getActiveUserLocale(); } catch (error) { /* English */ }
  return TidyWords.get(locale);
}

// With more than one Google account in the browser, Google runs a sidebar's
// buttons as the first account and refuses them (PERMISSION_DENIED). Menu items
// always run as the right person. So the menu does the work, and the sidebar
// arrives with its first answer already in it.
function tidyFromMenu() { openSidebar({ tidied: tidy(false) }); }
function tidySelectionFromMenu() { openSidebar({ tidied: tidy(true) }); }
function showSidebar() { openSidebar({ looked: look() }); }

function openSidebar(start) {
  var page = HtmlService.createTemplateFromFile('Sidebar');
  page.start = start;
  page.words = getWords();
  page.rtl = page.words.rtl;
  DocumentApp.getUi().showSidebar(page.evaluate().setTitle('Tidy Paste'));
}

function showHelp() {
  var page = HtmlService.createTemplateFromFile('Help');
  page.words = getWords();
  page.rtl = page.words.rtl;
  DocumentApp.getUi().showModalDialog(page.evaluate().setWidth(420).setHeight(330), 'Tidy Paste');
}

function bodyNow() { return DocumentApp.getActiveDocument().getActiveTab().asDocumentTab().getBody(); }

/** The element that lies directly in the body, or null for a header or footnote. */
function topOf(element, body) {
  var parent = element.getParent();
  while (parent && parent.getType() !== DocumentApp.ElementType.BODY_SECTION) { element = parent; parent = element.getParent(); }
  if (!parent) return null;
  try { return body.getChildIndex(element) >= 0 ? element : null; } catch (error) { return null; }
}

/** The numbers of the body's children that are selected, or null if none is. */
function selectedChildren(body) {
  var selection = DocumentApp.getActiveDocument().getSelection();
  if (!selection) return null;
  var chosen = {};
  var any = false;
  selection.getRangeElements().forEach(function (range) {
    var top = topOf(range.getElement(), body);
    if (top) { chosen[body.getChildIndex(top)] = true; any = true; }
  });
  return any ? chosen : null;
}

/** Text and nothing else: a paragraph with a picture is never rewritten. */
function isOnlyText(element) {
  for (var at = 0; at < element.getNumChildren(); at += 1) if (element.getChild(at).getType() !== DocumentApp.ElementType.TEXT) return false;
  return true;
}

/**
 * What there is to do, in the order of the document. Nothing is changed yet.
 *   { elements, blocks }  these elements become these blocks
 *   { element, runs }     this element keeps its place and gets clean text
 */
function planFor(body, chosen) {
  var Type = DocumentApp.ElementType;
  var jobs = [];
  var group = [];

  function closeGroup() {
    if (!group.length) return;
    var lines = [];
    var owner = [];
    group.forEach(function (element, index) {
      element.getText().split(/[\n\r\u000b]/).forEach(function (line) { lines.push(line); owner.push(index); });
    });
    var blocks = TidyParser.parseLines(lines);
    blocks.forEach(function (block, index) {
      // An empty line next to a heading, a list or a table was only there
      // for the marks. Between two ordinary paragraphs it stays.
      if (block.type !== 'blank') return;
      var before = blocks[index - 1];
      var after = blocks[index + 1];
      block.gone = Boolean((before && before.marked && before.type !== 'paragraph') || (after && after.marked && after.type !== 'paragraph'));
    });
    // Blocks that share a paragraph are written together.
    var segments = [];
    blocks.forEach(function (block) {
      var from = owner[block.from];
      var to = owner[block.to];
      var last = segments[segments.length - 1];
      var changed = block.marked || Boolean(block.gone);
      if (last && from <= last.to) { last.to = Math.max(last.to, to); last.changed = last.changed || changed; last.blocks.push(block); }
      else segments.push({ from: from, to: to, changed: changed, blocks: [block] });
    });
    segments.forEach(function (segment) {
      if (!segment.changed) return;
      var last = jobs[jobs.length - 1];
      if (last && last.elements && last.group === group && last.to === segment.from - 1) {
        last.to = segment.to;
        last.elements = last.elements.concat(group.slice(segment.from, segment.to + 1));
        last.blocks = last.blocks.concat(segment.blocks);
      } else jobs.push({ group: group, to: segment.to, elements: group.slice(segment.from, segment.to + 1), blocks: segment.blocks });
    });
    group = [];
  }

  function inPlace(element) {
    if (!isOnlyText(element)) return;
    var found = TidyParser.inline(element.getText());
    if (found.marked) jobs.push({ element: element, runs: found.runs });
  }

  for (var at = 0; at < body.getNumChildren(); at += 1) {
    var child = body.getChild(at);
    var type = child.getType();
    if (chosen && !chosen[at]) { closeGroup(); continue; }
    if (type === Type.PARAGRAPH && isOnlyText(child) && child.getHeading() === DocumentApp.ParagraphHeading.NORMAL) { group.push(child); continue; }
    closeGroup();
    if (type === Type.PARAGRAPH || type === Type.LIST_ITEM) inPlace(child);
    if (type === Type.TABLE) {
      for (var row = 0; row < child.getNumRows(); row += 1) {
        for (var cell = 0; cell < child.getRow(row).getNumCells(); cell += 1) {
          var box = child.getRow(row).getCell(cell);
          for (var inside = 0; inside < box.getNumChildren(); inside += 1) {
            var part = box.getChild(inside);
            // Our own code boxes are left alone: marks in code are code.
            if ((part.getType() === Type.PARAGRAPH || part.getType() === Type.LIST_ITEM) && part.editAsText().getFontFamily(0) !== MONO) inPlace(part);
          }
        }
      }
    }
  }
  closeGroup();
  return jobs;
}

function countOf(jobs) {
  var count = { headings: 0, lists: 0, tables: 0, formulas: 0, code: 0, other: 0, total: 0 };
  var KIND = { heading: 'headings', item: 'lists', table: 'tables', formula: 'formulas', code: 'code' };
  jobs.forEach(function (job) {
    (job.blocks || [{ type: 'paragraph', marked: true }]).forEach(function (block) {
      if (!block.marked) return;
      count[KIND[block.type] || 'other'] += 1;
      count.total += 1;
    });
  });
  return count;
}

/** What is there to tidy? Changes nothing. */
function look() {
  var body = bodyNow();
  return { all: countOf(planFor(body, null)) };
}

function tidy(onlySelection) {
  var body = bodyNow();
  var chosen = onlySelection ? selectedChildren(body) : null;
  if (onlySelection && !chosen) return { noSelection: true };
  var jobs = planFor(body, chosen);
  var lists = {};
  var written = [];
  jobs.forEach(function (job) {
    if (job.element) { writeRuns(job.element, job.runs); return; }
    var at = body.getChildIndex(job.elements[0]);
    written = written.concat(job.blocks);
    writeBlocks(body, at, job.blocks, lists);
    job.elements.forEach(function (element) {
      // A document must end with a paragraph, so the last one is emptied
      // when it cannot be taken away.
      try { element.removeFromParent(); } catch (error) { element.clear(); }
    });
  });
  return { count: countOf(jobs).total, steps: stepsIn(written) };
}

/** Puts a pasted answer where the cursor is, or at the end. */
function addText(text) {
  var blocks = TidyParser.parseLines(String(text || '').replace(/\r\n?/g, '\n').slice(0, 200000).split('\n'));
  blocks = blocks.filter(function (block) { return block.type !== 'blank'; });
  if (!blocks.length) return { empty: true };
  var body = bodyNow();
  var cursor = DocumentApp.getActiveDocument().getCursor();
  var top = cursor ? topOf(cursor.getElement(), body) : null;
  var at = top ? body.getChildIndex(top) + 1 : body.getNumChildren();
  var isEmpty = top && top.getType() === DocumentApp.ElementType.PARAGRAPH && top.getNumChildren() === 0;
  writeBlocks(body, at, blocks, {});
  if (isEmpty) { try { top.removeFromParent(); } catch (error) { /* the only paragraph */ } }
  return { count: blocks.length, steps: stepsIn(blocks) };
}

/** The first-level items that are still open, for the optional checklist link. */
function stepsIn(blocks) {
  var steps = blocks.filter(function (block) { return block.type === 'item' && block.level === 0 && block.ticked !== true; })
    .map(function (block) { return TidyParser.plain(block.runs).trim(); }).filter(Boolean);
  return steps.slice(0, 40);
}

function writeBlocks(body, at, blocks, lists) {
  var Heading = DocumentApp.ParagraphHeading;
  var HEADINGS = [Heading.HEADING1, Heading.HEADING2, Heading.HEADING3, Heading.HEADING4, Heading.HEADING5, Heading.HEADING6];
  blocks = blocks.filter(function (block) { return !block.gone; });

  function paragraph(runs) {
    var element = body.insertParagraph(at, '');
    at += 1;
    element.setHeading(Heading.NORMAL);
    writeRuns(element, runs);
    return element;
  }

  blocks.forEach(function (block, index) {
    if (block.type === 'blank') { paragraph([]); return; }
    if (block.type === 'heading') { paragraph(block.runs).setHeading(HEADINGS[block.level - 1]); return; }
    if (block.type === 'paragraph') {
      var element = paragraph(block.runs);
      if (block.level) { element.setIndentStart(36 * block.level); element.setIndentFirstLine(36 * block.level); }
      return;
    }
    if (block.type === 'formula') { paragraph(block.runs).setAlignment(DocumentApp.HorizontalAlignment.CENTER); return; }
    if (block.type === 'quote') {
      var quote = paragraph(block.runs);
      quote.setIndentStart(28);
      quote.setIndentFirstLine(28);
      if (quote.getText()) quote.editAsText().setForegroundColor('#5f6368');
      return;
    }
    if (block.type === 'rule') { body.insertHorizontalRule(at); at += 1; return; }
    if (block.type === 'item') { writeItem(block); return; }

    var table = body.insertTable(at, block.type === 'code' ? [[block.text]] : block.rows.map(function (row) { return row.map(function () { return ''; }); }));
    at += 1;
    table.setBorderColor(LINE);
    if (block.type === 'code') {
      var box = table.getRow(0).getCell(0);
      box.setBackgroundColor(SHADE);
      if (block.text) box.editAsText().setFontFamily(MONO).setFontSize(9);
    } else {
      block.rows.forEach(function (row, down) {
        row.forEach(function (runs, across) {
          var cell = table.getRow(down).getCell(across);
          var line = cell.getChild(0).asParagraph();
          writeRuns(line, runs);
          if (block.align[across]) line.setAlignment(block.align[across] === 'center' ? DocumentApp.HorizontalAlignment.CENTER : DocumentApp.HorizontalAlignment.RIGHT);
          if (down === 0) { cell.setBackgroundColor(SHADE); if (line.getText()) line.editAsText().setBold(true); }
        });
      });
    }
    // Two tables that touch become one, so a small space goes between them.
    var next = blocks[index + 1];
    if (next && (next.type === 'table' || next.type === 'code')) paragraph([]);
  });

  function writeItem(block) {
    var Glyph = DocumentApp.GlyphType;
    var runs = block.ticked === null ? block.runs : [{ text: block.ticked ? '☑ ' : '☐ ' }].concat(block.runs);
    var item = body.insertListItem(at, '');
    at += 1;
    item.setHeading(Heading.NORMAL);
    var kind = block.ordered ? 'ordered' : 'plain';
    // "2." after a paragraph goes on with the list that "1." began.
    var goesOn = block.level > 0 ? lists.last : block.ordered && block.number > 1 ? lists.ordered : lists.open === kind ? lists[kind] : null;
    if (goesOn) { try { item.setListId(goesOn); } catch (error) { /* a list of its own */ } }
    item.setNestingLevel(block.level);
    item.setGlyphType(block.ordered ? [Glyph.NUMBER, Glyph.LATIN_LOWER, Glyph.ROMAN_LOWER][block.level % 3] : [Glyph.BULLET, Glyph.HOLLOW_BULLET, Glyph.SQUARE_BULLET][block.level % 3]);
    writeRuns(item, runs);
    lists.last = item;
    if (block.level === 0) { lists[kind] = item; lists.open = kind; }
  }
}

/** Writes runs into a paragraph or list item and clears what was there. */
function writeRuns(element, runs) {
  var Align = DocumentApp.TextAlignment;
  var whole = TidyParser.plain(runs);
  element.setText(whole);
  if (!whole) return;
  if (TidyParser.isRtl(whole)) element.setLeftToRight(false);
  var text = element.editAsText();
  var at = 0;
  runs.forEach(function (run) {
    var end = at + run.text.length - 1;
    if (run.text) {
      if (run.bold) text.setBold(at, end, true);
      if (run.italic) text.setItalic(at, end, true);
      if (run.strike) text.setStrikethrough(at, end, true);
      if (run.code) { text.setFontFamily(at, end, MONO); text.setBackgroundColor(at, end, SHADE); }
      if (run.sup || run.sub) text.setTextAlignment(at, end, run.sup ? Align.SUPERSCRIPT : Align.SUBSCRIPT);
      if (run.link) text.setLinkUrl(at, end, run.link);
    }
    at = end + 1;
  });
}
