// Makes the Word and Excel files, inside the browser. No library, no network:
// both formats are small XML files in a zip, and the zip is written here
// without compression.
(function (root) {
  "use strict";
  var core = root.ZavqeraCore;
  var HOME = "https://zavqera.com/extension?utm_source=extension-file&utm_medium=";
  var CREDIT = "Made with ZAVQERA";

  function xml(text) {
    return String(text)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "")
      .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "$1")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /** Whether a text reads from right to left (its first letter decides). */
  function isRtl(text) {
    var letter = /[A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF\u0590-\u08FF\uFB1D-\uFEFC\u0900-\u0DFF\u0E00-\u0E7F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/.exec(text);
    return Boolean(letter) && /[\u0590-\u08FF\uFB1D-\uFEFC]/.test(letter[0]);
  }

  var TABLE = (function () {
    var table = [];
    for (var n = 0; n < 256; n += 1) {
      var c = n;
      for (var k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table.push(c >>> 0);
    }
    return table;
  })();
  function crc32(bytes) {
    var c = 0xffffffff;
    for (var i = 0; i < bytes.length; i += 1) c = TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  /** A zip of { name: text }, stored without compression. */
  function zip(files) {
    var encoder = new TextEncoder();
    var parts = [];
    var directory = [];
    var offset = 0;
    var names = Object.keys(files);
    function numbers(list) {
      var bytes = [];
      list.forEach(function (pair) { for (var i = 0; i < pair[1]; i += 1) bytes.push((pair[0] >>> (8 * i)) & 255); });
      return new Uint8Array(bytes);
    }
    names.forEach(function (name) {
      var title = encoder.encode(name);
      var data = encoder.encode(files[name]);
      // Version 2.0, UTF-8 names, stored, 1 January 2026.
      var common = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x5c21, 2], [crc32(data), 4], [data.length, 4], [data.length, 4], [title.length, 2], [0, 2]];
      var head = numbers([[0x04034b50, 4]].concat(common));
      parts.push(head, title, data);
      directory.push(numbers([[0x02014b50, 4], [20, 2]].concat(common, [[0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]])), title);
      offset += head.length + title.length + data.length;
    });
    var size = directory.reduce(function (sum, part) { return sum + part.length; }, 0);
    var all = parts.concat(directory, [numbers([[0x06054b50, 4], [0, 2], [0, 2], [names.length, 2], [names.length, 2], [size, 4], [offset, 4], [0, 2]])]);
    var out = new Uint8Array(all.reduce(function (sum, part) { return sum + part.length; }, 0));
    var at = 0;
    all.forEach(function (part) { out.set(part, at); at += part.length; });
    return out;
  }

  var HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  var RELS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  var PACKAGE = "http://schemas.openxmlformats.org/package/2006/";

  function relationships(list) {
    return HEAD + '<Relationships xmlns="' + PACKAGE + 'relationships">' + list.map(function (rel) {
      return '<Relationship Id="' + rel[0] + '" Type="' + RELS + "/" + rel[1] + '" Target="' + xml(rel[2]) + '"' + (rel[3] ? ' TargetMode="External"' : "") + "/>";
    }).join("") + "</Relationships>";
  }

  // ---- Word ----

  function docx(doc) {
    var links = [];
    function linkId(url) {
      var found = links.indexOf(url);
      if (found < 0) { links.push(url); found = links.length - 1; }
      return "link" + (found + 1);
    }
    function run(item, rtl) {
      if (item.br) return "<w:r><w:br/></w:r>";
      var look = (item.c ? '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>' : "") +
        (item.b ? "<w:b/><w:bCs/>" : "") + (item.i ? "<w:i/><w:iCs/>" : "") +
        (item.a ? '<w:color w:val="0B7A73"/><w:u w:val="single"/>' : "") + (rtl ? "<w:rtl/>" : "");
      var out = "<w:r>" + (look ? "<w:rPr>" + look + "</w:rPr>" : "") + '<w:t xml:space="preserve">' + xml(item.t) + "</w:t></w:r>";
      return item.a ? '<w:hyperlink r:id="' + linkId(item.a) + '">' + out + "</w:hyperlink>" : out;
    }
    function paragraph(runs, options) {
      options = options || {};
      var rtl = isRtl(core.plain(runs));
      var look = (options.style ? '<w:pStyle w:val="' + options.style + '"/>' : "") + (rtl ? "<w:bidi/>" : "") +
        (options.indent ? '<w:ind w:left="' + options.indent + '"' + (options.hang ? ' w:hanging="' + options.hang + '"' : "") + "/>" : "");
      return "<w:p>" + (look ? "<w:pPr>" + look + "</w:pPr>" : "") + (options.mark ? "<w:r><w:t>" + xml(options.mark) + "</w:t></w:r><w:r><w:tab/></w:r>" : "") +
        runs.map(function (item) { return run(item, rtl); }).join("") + "</w:p>";
    }
    function table(rows) {
      var width = Math.max.apply(null, rows.map(function (row) { return row.length; }));
      var each = Math.floor(9000 / width);
      var rtl = isRtl(rows.map(function (row) { return row.map(core.plain).join(" "); }).join(" "));
      return '<w:tbl><w:tblPr><w:tblStyle w:val="Grid"/>' + (rtl ? "<w:bidiVisual/>" : "") + '<w:tblW w:w="' + each * width + '" w:type="dxa"/></w:tblPr><w:tblGrid>' +
        new Array(width + 1).join('<w:gridCol w:w="' + each + '"/>') + "</w:tblGrid>" +
        rows.map(function (row, index) {
          var cells = "";
          for (var i = 0; i < width; i += 1) {
            var runs = row[i] || [];
            if (index === 0) runs = runs.map(function (item) { return Object.assign({}, item, { b: true }); });
            cells += '<w:tc><w:tcPr><w:tcW w:w="' + each + '" w:type="dxa"/>' + (index === 0 ? '<w:shd w:val="clear" w:color="auto" w:fill="E6F4F2"/>' : "") + "</w:tcPr>" + paragraph(runs, { style: "Cell" }) + "</w:tc>";
          }
          return "<w:tr>" + (index === 0 ? "<w:trPr><w:tblHeader/></w:trPr>" : "") + cells + "</w:tr>";
        }).join("") + "</w:tbl>" + paragraph([]);
    }
    function block(item) {
      if (item.type === "who") return paragraph([{ t: item.text }], { style: "Speaker" });
      if (item.type === "h") return paragraph(item.runs, { style: "Heading" + Math.min(item.level, 4) });
      if (item.type === "li") return paragraph(item.runs, { style: "Item", indent: 420 * (item.depth + 1), hang: 420, mark: item.mark });
      if (item.type === "code") return paragraph(item.text.split("\n").reduce(function (runs, line, index) { return runs.concat(index ? [{ t: "", br: true }] : [], [{ t: line }]); }, []), { style: "Code" });
      if (item.type === "table") return table(item.rows);
      if (item.type === "hr") return paragraph([]);
      return paragraph(item.runs, { indent: item.depth ? 420 * item.depth : 0 });
    }
    function style(id, name, look, paragraphLook, based) {
      return '<w:style w:type="paragraph" w:styleId="' + id + '"' + (id === "Normal" ? ' w:default="1"' : "") + '><w:name w:val="' + name + '"/>' + (based ? '<w:basedOn w:val="Normal"/>' : "") +
        (/^Heading/.test(id) ? "<w:qFormat/>" : "") + "<w:pPr>" + paragraphLook + "</w:pPr><w:rPr>" + look + "</w:rPr></w:style>";
    }
    function size(points) { return '<w:sz w:val="' + points * 2 + '"/><w:szCs w:val="' + points * 2 + '"/>'; }
    var bold = "<w:b/><w:bCs/>";
    var styles = HEAD + '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Arial"/>' + size(11) + "</w:rPr></w:rPrDefault></w:docDefaults>" +
      style("Normal", "Normal", "", '<w:spacing w:after="140" w:line="276" w:lineRule="auto"/>') +
      style("Title", "Title", bold + size(20), '<w:spacing w:after="240"/>', true) +
      [[1, 17], [2, 15], [3, 13], [4, 12]].map(function (pair) { return style("Heading" + pair[0], "heading " + pair[0], bold + size(pair[1]), '<w:keepNext/><w:spacing w:before="240" w:after="100"/><w:outlineLvl w:val="' + (pair[0] - 1) + '"/>', true); }).join("") +
      style("Item", "Item", "", '<w:spacing w:after="70"/>', true) + style("Cell", "Cell", "", '<w:spacing w:after="40"/>', true) +
      style("Code", "Code", '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>' + size(9.5), '<w:shd w:val="clear" w:color="auto" w:fill="F3F5F5"/><w:spacing w:after="140"/>', true) +
      style("Speaker", "Speaker", bold + '<w:color w:val="0B7A73"/>' + size(11), '<w:keepNext/><w:pBdr><w:top w:val="single" w:sz="4" w:space="6" w:color="D5DDDC"/></w:pBdr><w:spacing w:before="280" w:after="80"/>', true) +
      style("Credit", "Credit", size(9), '<w:spacing w:before="400"/>', true) +
      '<w:style w:type="table" w:styleId="Grid"><w:name w:val="Table Grid"/><w:tblPr><w:tblBorders>' +
      ["top", "left", "bottom", "right", "insideH", "insideV"].map(function (side) { return "<w:" + side + ' w:val="single" w:sz="4" w:space="0" w:color="BFCBC9"/>'; }).join("") +
      '</w:tblBorders><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>';

    var skip = doc.blocks[0] && doc.blocks[0].type === "h" && core.titleOf(doc.blocks) === doc.title ? 1 : 0;
    var body = paragraph([{ t: doc.title }], { style: "Title" }) + doc.blocks.slice(skip).map(block).join("") +
      (doc.credit === false ? "" : paragraph([{ t: CREDIT, a: HOME + "word" }], { style: "Credit" }));
    var documentXml = HEAD + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="' + RELS + '"><w:body>' + body +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1300" w:right="1300" w:bottom="1300" w:left="1300" w:header="700" w:footer="700" w:gutter="0"/></w:sectPr></w:body></w:document>';
    return zip({
      "[Content_Types].xml": HEAD + '<Types xmlns="' + PACKAGE + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>',
      "_rels/.rels": relationships([["rId1", "officeDocument", "word/document.xml"]]),
      "word/document.xml": documentXml,
      "word/styles.xml": styles,
      "word/_rels/document.xml.rels": relationships([["styles", "styles", "styles.xml"]].concat(links.map(function (url, index) { return ["link" + (index + 1), "hyperlink", url, true]; })))
    });
  }

  // ---- Excel ----

  function column(index) {
    return (index >= 26 ? String.fromCharCode(64 + Math.floor(index / 26)) : "") + String.fromCharCode(65 + (index % 26));
  }

  /** The sheets: the steps (or the chat), then each table on its own sheet. */
  function sheetsOf(doc, words) {
    var sheets = [];
    var chat = doc.blocks.some(function (block) { return block.type === "who"; });
    var steps = doc.blocks.filter(function (block) { return block.type === "li"; });
    var tables = doc.blocks.filter(function (block) { return block.type === "table"; });
    if (chat) {
      var rows = [];
      doc.blocks.forEach(function (block) {
        if (block.type === "who") { rows.push([block.text, ""]); return; }
        var text = block.type === "code" ? block.text : block.type === "table" ? block.rows.map(function (row) { return row.map(core.plain).join(" | "); }).join("\n") : block.runs ? new Array((block.depth || 0) + 1).join("   ") + (block.mark ? block.mark + " " : "") + core.plain(block.runs) : "";
        if (!text) return;
        if (!rows.length) rows.push(["", ""]);
        var last = rows[rows.length - 1];
        last[1] += (last[1] ? "\n" : "") + text;
      });
      sheets.push({ name: "Chat", widths: [16, 110], rows: rows });
    } else if (steps.length) {
      sheets.push({ name: words.step, header: true, widths: [60, 18, 14, 10, 30], rows: [[words.step, words.owner, words.due, words.done, words.proof]].concat(steps.map(function (step) {
        return [new Array(step.depth + 1).join("    ") + core.plain(step.runs), "", "", "☐", ""];
      })) });
    } else if (!tables.length) {
      sheets.push({ name: "Text", widths: [110], rows: doc.blocks.map(function (block) { return [block.text || (block.runs ? core.plain(block.runs) : "")]; }).filter(function (row) { return row[0]; }) });
    }
    tables.forEach(function (table, index) {
      var rows = table.rows.map(function (row) { return row.map(core.plain); });
      var widths = rows[0].map(function (_, at) { return Math.min(60, Math.max(12, Math.max.apply(null, rows.map(function (row) { return (row[at] || "").length + 2; })))); });
      sheets.push({ name: tables.length > 1 ? "Table " + (index + 1) : "Table", header: true, widths: widths, rows: rows });
    });
    return sheets;
  }

  // "1,250" or "12.5" become numbers that Excel can add up. A code such as
  // 007, a phone number or a date stays as it was written.
  function numberOf(text) {
    if (/^-?(0|[1-9]\d{0,14})(\.\d+)?$/.test(text)) return text;
    if (/^-?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(text)) return text.replace(/,/g, "");
    return null;
  }

  function xlsx(doc, words) {
    var used = {};
    var sheets = sheetsOf(doc, words);
    var files = {};
    sheets.forEach(function (sheet, index) {
      var name = sheet.name.replace(/[\\\/?*\[\]:]/g, " ").trim().slice(0, 28) || "Sheet";
      while (used[name.toLowerCase()]) name = name + " " + (index + 1);
      used[name.toLowerCase()] = true;
      sheet.title = name;
      var rtl = isRtl(sheet.rows.slice(sheet.header ? 1 : 0).map(function (row) { return row.join(" "); }).join(" "));
      function cell(text, at, row, look) {
        var value = String(text);
        var number = look === 1 ? null : numberOf(value);
        var ref = ' r="' + column(at) + row + '" s="' + look + '"';
        return number !== null ? "<c" + ref + "><v>" + number + "</v></c>" : "<c" + ref + ' t="inlineStr"><is><t xml:space="preserve">' + xml(value.slice(0, 32000)) + "</t></is></c>";
      }
      var credit = sheet.rows.length + 2;
      files["xl/worksheets/sheet" + (index + 1) + ".xml"] = HEAD + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="' + RELS + '"><sheetViews><sheetView workbookViewId="0"' + (rtl ? ' rightToLeft="1"' : "") + ">" +
        (sheet.header ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' : "") + "</sheetView></sheetViews><cols>" +
        sheet.widths.map(function (width, at) { return '<col min="' + (at + 1) + '" max="' + (at + 1) + '" width="' + width + '" customWidth="1"/>'; }).join("") + "</cols><sheetData>" +
        sheet.rows.map(function (row, at) { return '<row r="' + (at + 1) + '">' + row.map(function (text, i) { return cell(text, i, at + 1, sheet.header && at === 0 ? 1 : 2); }).join("") + "</row>"; }).join("") +
        (doc.credit === false ? "</sheetData></worksheet>" : '<row r="' + credit + '">' + cell(CREDIT, 0, credit, 3) + '</row></sheetData><hyperlinks><hyperlink ref="A' + credit + '" r:id="rId1"/></hyperlinks></worksheet>');
      if (doc.credit !== false) files["xl/worksheets/_rels/sheet" + (index + 1) + ".xml.rels"] = relationships([["rId1", "hyperlink", HOME + "excel", true]]);
    });
    files["xl/workbook.xml"] = HEAD + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="' + RELS + '"><sheets>' + sheets.map(function (sheet, index) { return '<sheet name="' + xml(sheet.title) + '" sheetId="' + (index + 1) + '" r:id="rId' + (index + 1) + '"/>'; }).join("") + "</sheets></workbook>";
    files["xl/_rels/workbook.xml.rels"] = relationships(sheets.map(function (sheet, index) { return ["rId" + (index + 1), "worksheet", "worksheets/sheet" + (index + 1) + ".xml"]; }).concat([["styles", "styles", "styles.xml"]]));
    files["xl/styles.xml"] = HEAD + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><u/><sz val="9"/><color rgb="FF0B7A73"/><name val="Calibri"/></font></fonts>' +
      '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE6F4F2"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs>' +
      '<cellXfs count="4"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf fontId="2" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
    files["_rels/.rels"] = relationships([["rId1", "officeDocument", "xl/workbook.xml"]]);
    var types = HEAD + '<Types xmlns="' + PACKAGE + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      sheets.map(function (sheet, index) { return '<Override PartName="/xl/worksheets/sheet' + (index + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join("") + "</Types>";
    return zip(Object.assign({ "[Content_Types].xml": types }, files));
  }

  function fileName(title, extension) {
    var name = String(title || "").replace(/[\u0000-\u001F\\\/:*?"<>|#%~]+/g, " ").replace(/\s+/g, " ").trim().replace(/^\.+|\.+$/g, "").slice(0, 80).trim();
    return (name || "AI answer") + "." + extension;
  }

  /** Saves the file. PDF goes through a print page, opened by the worker. */
  function save(doc, format) {
    if (format === "pdf") { chrome.runtime.sendMessage({ zavqera: "print", doc: doc }); return; }
    function word(key) { return chrome.i18n.getMessage(key); }
    var bytes = format === "docx" ? docx(doc) : xlsx(doc, { step: word("colStep"), owner: word("colOwner"), due: word("colDue"), done: word("colDone"), proof: word("colProof") });
    var type = format === "docx" ? "wordprocessingml.document" : "spreadsheetml.sheet";
    var url = URL.createObjectURL(new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument." + type }));
    var link = document.createElement("a");
    link.href = url;
    link.download = fileName(doc.title, format);
    link.style.display = "none";
    link.setAttribute("data-zavqera", "file");
    document.documentElement.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }

  root.ZavqeraFiles = { docx: docx, xlsx: xlsx, zip: zip, fileName: fileName, isRtl: isRtl, save: save, HOME: HOME, CREDIT: CREDIT };
})(typeof self !== "undefined" ? self : globalThis);
