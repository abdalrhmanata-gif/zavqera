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
  DocumentApp.getUi().showSidebar(page.evaluate().setTitle('Tidy Paste for AI Answers'));
}

function showHelp() {
  var page = HtmlService.createTemplateFromFile('Help');
  page.words = getWords();
  page.rtl = page.words.rtl;
  DocumentApp.getUi().showModalDialog(page.evaluate().setWidth(420).setHeight(330), 'Tidy Paste for AI Answers');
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
 * An empty line next to a heading or a list was only there for the marks; the
 * space is written with the block. Between ordinary paragraphs it stays, and
 * around a table too, because a table has no space of its own.
 */
function dropBlanks(blocks) {
  var OWN_SPACE = { heading: true, item: true, quote: true, formula: true, rule: true };
  function spaced(block) { return Boolean(block && block.marked && OWN_SPACE[block.type]); }
  blocks.forEach(function (block, index) {
    if (block.type !== 'blank') return;
    var before = blocks[index - 1];
    var after = blocks[index + 1];
    var afterTable = Boolean(before && (before.type === 'table' || before.type === 'code'));
    block.gone = afterTable ? Boolean(after && after.type === 'heading') : spaced(before) || spaced(after);
  });
  return blocks;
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
    dropBlanks(blocks);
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
    if (job.element) { writeRuns(job.element, job.runs, looksOf([job.element])); return; }
    var at = body.getChildIndex(job.elements[0]);
    written = written.concat(job.blocks);
    writeBlocks(body, at, job.blocks, lists, looksOf(job.elements));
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
  if (!blocks.some(function (block) { return block.type !== 'blank'; })) return { empty: true };
  dropBlanks(blocks);
  var body = bodyNow();
  var cursor = DocumentApp.getActiveDocument().getCursor();
  var top = cursor ? topOf(cursor.getElement(), body) : null;
  var at = top ? body.getChildIndex(top) + 1 : body.getNumChildren();
  var isEmpty = top && top.getType() === DocumentApp.ElementType.PARAGRAPH && top.getNumChildren() === 0;
  writeBlocks(body, at, blocks, {}, null);
  if (isEmpty) { try { top.removeFromParent(); } catch (error) { /* the only paragraph */ } }
  return { count: blocks.length, steps: stepsIn(blocks) };
}

/** The first-level items that are still open, for the optional checklist link. */
function stepsIn(blocks) {
  var steps = blocks.filter(function (block) { return block.type === 'item' && block.level === 0 && block.ticked !== true; })
    .map(function (block) { return TidyParser.plain(block.runs).trim(); }).filter(Boolean);
  return steps.slice(0, 40);
}

/**
 * How the old text looked: { text, parts: [{ from, to, looks }], at }. Real
 * bold, links, fonts and colours that were there before are written again.
 */
function looksOf(elements) {
  var source = { text: '', parts: [], at: 0 };
  elements.forEach(function (element) {
    var text = element.editAsText();
    var value = text.getText();
    var start = source.text.length;
    source.text += value + '\n';
    if (!value) return;
    var starts = text.getTextAttributeIndices();
    if (!starts.length || starts[0] !== 0) starts.unshift(0);
    starts.forEach(function (from, index) {
      var to = index + 1 < starts.length ? starts[index + 1] : value.length;
      if (to > from) source.parts.push({ from: start + from, to: start + to, looks: {
        family: text.getFontFamily(from), size: text.getFontSize(from), color: text.getForegroundColor(from), back: text.getBackgroundColor(from),
        bold: text.isBold(from), italic: text.isItalic(from), underline: text.isUnderline(from), strike: text.isStrikethrough(from), link: text.getLinkUrl(from)
      } });
    });
  });
  return source;
}

function writeBlocks(body, at, blocks, lists, source) {
  var Heading = DocumentApp.ParagraphHeading;
  var Glyph = DocumentApp.GlyphType;
  var HEADINGS = [Heading.HEADING1, Heading.HEADING2, Heading.HEADING3, Heading.HEADING4, Heading.HEADING5, Heading.HEADING6];
  var GAP = 8;
  var sublists = [];
  // Only items that follow each other belong together without saying so.
  lists.open = null;
  blocks = blocks.filter(function (block) { return !block.gone; });

  // A new paragraph copies its neighbour, so everything it may copy is set.
  function paragraph(runs, heading) {
    var element = body.insertParagraph(at, '');
    at += 1;
    element.setHeading(heading || Heading.NORMAL);
    element.setAlignment(null);
    element.setIndentStart(0).setIndentFirstLine(0);
    if (!heading) element.setSpacingBefore(0).setSpacingAfter(0);
    writeRuns(element, runs, source, Boolean(heading));
    return element;
  }
  function isItem(block) { return Boolean(block && block.type === 'item'); }
  function gaps(element, before, after) { element.setSpacingBefore(before ? GAP : 0).setSpacingAfter(after ? GAP : 0); }

  blocks.forEach(function (block, index) {
    var previous = blocks[index - 1];
    var next = blocks[index + 1];
    if (block.type !== 'item' && block.type !== 'blank') lists.open = null;
    if (block.type === 'blank') { paragraph([]); return; }
    if (block.type === 'heading') { paragraph(block.runs, HEADINGS[block.level - 1]); return; }
    if (block.type === 'paragraph') {
      var element = paragraph(block.runs);
      if (block.level) element.setIndentStart(36 * block.level).setIndentFirstLine(36 * block.level);
      return;
    }
    if (block.type === 'formula') {
      var formula = paragraph(block.runs);
      formula.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
      gaps(formula, true, true);
      return;
    }
    if (block.type === 'quote') {
      var quote = paragraph(block.runs);
      quote.setIndentStart(28).setIndentFirstLine(28);
      gaps(quote, !previous || previous.type !== 'quote', !next || next.type !== 'quote');
      if (quote.getText()) quote.editAsText().setForegroundColor('#5f6368');
      return;
    }
    if (block.type === 'rule') { body.insertHorizontalRule(at); at += 1; return; }
    if (block.type === 'item') {
      var first = !isItem(previous) && !(previous && previous.type === 'heading');
      gaps(block.ticked === null ? listItem(block) || markedItem(block, block.number + '. ') : markedItem(block, block.ticked ? '☑ ' : '☐ '), first, !isItem(next));
      return;
    }

    var table = body.insertTable(at, block.type === 'code' ? [[block.text]] : block.rows.map(function (row) { return row.map(function () { return ''; }); }));
    at += 1;
    table.setBorderColor(LINE);
    if (block.type === 'code') {
      var box = table.getRow(0).getCell(0);
      if (block.text) box.editAsText().setAttributes(plainLooks()).setFontFamily(MONO).setFontSize(9);
      box.setBackgroundColor(SHADE);
    } else {
      block.rows.forEach(function (row, down) {
        row.forEach(function (runs, across) {
          var cell = table.getRow(down).getCell(across);
          var line = cell.getChild(0).asParagraph();
          writeRuns(line, runs, source);
          if (block.align[across]) line.setAlignment(block.align[across] === 'center' ? DocumentApp.HorizontalAlignment.CENTER : DocumentApp.HorizontalAlignment.RIGHT);
          if (down === 0) { cell.setBackgroundColor(SHADE); if (line.getText()) line.editAsText().setBold(true); }
        });
      });
    }
    // A table has no space of its own, and two that touch become one.
    if (next && next.type !== 'blank' && next.type !== 'heading') paragraph([]);
  });

  // The next first-level item gives a sub-list back its letters, so its marks are set again.
  sublists.forEach(function (sub) { sub.item.setGlyphType(sub.glyph); });

  /** An item whose marker is text: a box to tick, or a number no list can show. */
  function markedItem(block, marker) {
    var line = paragraph([{ text: marker }].concat(block.runs));
    line.setIndentFirstLine(18 + 36 * block.level).setIndentStart(36 + 36 * block.level);
    lists.open = null;
    return line;
  }

  /**
   * "2." goes on with the list that has "1.", also when a paragraph is between
   * them. A script cannot begin a list at "3.", so without its list this gives
   * null and the number is written as text, rather than a wrong number.
   */
  function numberedBefore(number) {
    if (lists.ordered && lists.count === number - 1) return lists.ordered;
    for (var up = at - 1; up >= 0; up -= 1) {
      var above = body.getChild(up);
      if (above.getType() !== DocumentApp.ElementType.LIST_ITEM) continue;
      above = above.asListItem();
      if (above.getNestingLevel() || above.getGlyphType() !== Glyph.NUMBER) continue;
      var id = above.getListId();
      var count = 0;
      for (var look = up; look >= 0; look -= 1) {
        var one = body.getChild(look);
        if (one.getType() === DocumentApp.ElementType.LIST_ITEM && one.asListItem().getListId() === id && !one.asListItem().getNestingLevel()) count += 1;
      }
      return count === number - 1 ? above : null;
    }
    return null;
  }

  function listItem(block) {
    var kind = block.ordered ? 'ordered' : 'plain';
    // Bullets below a numbered step are a list of their own: in one list,
    // Google Docs gives the lower level letters whatever is asked for.
    // A new item joins the list above it, unless a paragraph is between them.
    var mine = kind + (block.level ? block.level : '');
    var goesOn;
    if (block.level) goesOn = lists[mine];
    // Some answers number every item "1."; after a "3.", a "1." is a new list.
    else if (lists.open === kind && (!block.ordered || block.number === lists.count + 1 || (block.number === 1 && lists.number === 1))) goesOn = lists[kind];
    else if (block.ordered && block.number > 1) {
      goesOn = numberedBefore(block.number);
      if (!goesOn) return null;
      lists.count = block.number - 1;
    }
    var apart = goesOn ? null : body.insertParagraph(at, '');
    var item = body.insertListItem(apart ? at + 1 : at, '');
    if (apart) apart.removeFromParent();
    at += 1;
    item.setHeading(Heading.NORMAL).setAlignment(null);
    if (goesOn) { try { item.setListId(goesOn); } catch (error) { /* a list of its own */ } }
    item.setNestingLevel(block.level);
    var glyph = block.ordered ? [Glyph.NUMBER, Glyph.LATIN_LOWER, Glyph.ROMAN_LOWER][block.level % 3] : [Glyph.BULLET, Glyph.HOLLOW_BULLET, Glyph.SQUARE_BULLET][block.level % 3];
    item.setGlyphType(glyph);
    if (block.level) sublists.push({ item: item, glyph: glyph });
    writeRuns(item, block.runs, source);
    lists[mine] = item;
    if (block.level === 0) lists.open = kind;
    if (block.level === 0 && block.ordered) { lists.count = goesOn ? lists.count + 1 : 1; lists.number = block.number; }
    // A numbered sub-list starts again below each step.
    [1, 2, 3, 4, 5, 6, 7, 8].forEach(function (level) { if (level > block.level) delete lists['ordered' + level]; });
    return item;
  }
}

function plainLooks() {
  var Attribute = DocumentApp.Attribute;
  var looks = {};
  [Attribute.BOLD, Attribute.ITALIC, Attribute.UNDERLINE, Attribute.STRIKETHROUGH, Attribute.FOREGROUND_COLOR, Attribute.BACKGROUND_COLOR,
    Attribute.LINK_URL, Attribute.FONT_FAMILY, Attribute.FONT_SIZE].forEach(function (name) { looks[name] = null; });
  return looks;
}

/** Writes runs into a paragraph or list item and clears what was there. */
function writeRuns(element, runs, source, isHeading) {
  var Align = DocumentApp.TextAlignment;
  var whole = TidyParser.plain(runs);
  // Google Docs refuses to write an empty text, as in an empty table cell.
  if (!whole) { if (element.getText()) element.clear(); return; }
  element.setText(whole);
  element.setLeftToRight(!TidyParser.isRtl(whole));
  var text = element.editAsText();
  text.setAttributes(plainLooks());
  text.setTextAlignment(Align.NORMAL);
  var at = 0;
  // Links come last: whatever is written after one takes on its blue.
  var links = [];
  runs.forEach(function (run) {
    var end = at + run.text.length - 1;
    if (run.text) {
      if (source) oldLooks(text, run.text, at, source, isHeading, links);
      if (run.bold) text.setBold(at, end, true);
      if (run.italic) text.setItalic(at, end, true);
      if (run.strike) text.setStrikethrough(at, end, true);
      if (run.code) { text.setFontFamily(at, end, MONO); text.setBackgroundColor(at, end, SHADE); }
      if (run.sup || run.sub) text.setTextAlignment(at, end, run.sup ? Align.SUPERSCRIPT : Align.SUBSCRIPT);
      if (run.link) links.push([at, end, run.link]);
    }
    at = end + 1;
  });
  links.forEach(function (link) { text.setLinkUrl(link[0], link[1], link[2]); });
}

/** Finds a run's words in the old text and gives them the looks they had. */
function oldLooks(text, sought, at, source, isHeading, links) {
  var found = source.text.indexOf(sought, source.at);
  // A formula or a box to tick is not in the old text: it gets the font there.
  if (found >= 0) source.at = found + sought.length;
  var near = source.parts.filter(function (part) { return part.to > source.at; })[0] || source.parts[source.parts.length - 1];
  source.parts.forEach(function (part) {
    var from = found < 0 ? 0 : Math.max(part.from, found) - found;
    var to = found < 0 ? sought.length : Math.min(part.to, found + sought.length) - found;
    if (found < 0 ? part !== near : to <= from) return;
    var looks = part.looks;
    from += at;
    to += at - 1;
    // The font first: setting it takes bold away. A link brings its own colour.
    if (looks.family) text.setFontFamily(from, to, looks.family);
    if (looks.size && !isHeading) text.setFontSize(from, to, looks.size);
    if (looks.color && !looks.link) text.setForegroundColor(from, to, looks.color);
    if (found < 0) return;
    if (looks.back) text.setBackgroundColor(from, to, looks.back);
    if (looks.bold && !isHeading) text.setBold(from, to, true);
    if (looks.italic) text.setItalic(from, to, true);
    if (looks.underline && !looks.link) text.setUnderline(from, to, true);
    if (looks.strike) text.setStrikethrough(from, to, true);
    if (looks.link) links.push([from, to, looks.link]);
  });
}
