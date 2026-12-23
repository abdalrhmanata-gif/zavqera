// Made from apps/docs-addon/src/Parser.js by sync-parser.mjs. Change it there.
// Tidy Paste, a Google Docs add-on by ZAVQERA. Reads the text that AI
// assistants write (Markdown, simple formulas, citation marks) and says what
// each line is. It touches no document and no network, so it can be tested
// without Google.
//
// parseLines(lines) gives blocks. Each has the lines it came from (from, to)
// and `marked`: true when the line holds marks that a reader should not see.
// A block that is not marked is left exactly as it is in the document.
var TidyParser = (function () {
  'use strict';

  var CITATIONS = [
    /\uE200[\s\S]*?\uE201/g,
    /【[^】\n]{0,80}】/g,
    /:contentReference\[oaicite:\d+\](?:\{index=\d+\})?/g,
    /\[oaicite:\d+\]/g,
    /\[cite_(?:start|end)\]/g,
    /\[cite:\s*[\d,\s]+\]/g
  ];
  function withoutCitations(text) {
    return CITATIONS.reduce(function (rest, mark) { return rest.replace(mark, ''); }, text);
  }

  /** The address without the tag that ChatGPT adds to every link. */
  function cleanUrl(url) {
    return url.replace(/([?&])utm_source=(?:chatgpt\.com|openai)(&|(?=#)|$)/, function (all, before, after) { return after === '&' ? before : ''; });
  }

  var SIGNS = {
    alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ',
    lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ', phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
    Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
    times: ' × ', cdot: ' · ', div: ' ÷ ', pm: ' ± ', mp: ' ∓ ', le: ' ≤ ', leq: ' ≤ ', ge: ' ≥ ', geq: ' ≥ ', ne: ' ≠ ', neq: ' ≠ ', approx: ' ≈ ', equiv: ' ≡ ', sim: ' ∼ ',
    propto: ' ∝ ', to: ' → ', rightarrow: ' → ', leftarrow: ' ← ', Rightarrow: ' ⇒ ', Leftrightarrow: ' ⇔ ', implies: ' ⇒ ', iff: ' ⇔ ', in: ' ∈ ', notin: ' ∉ ', subset: ' ⊂ ',
    subseteq: ' ⊆ ', cup: ' ∪ ', cap: ' ∩ ', forall: '∀', exists: '∃', infty: '∞', partial: '∂', nabla: '∇', sum: '∑', prod: '∏', int: '∫', degree: '°', circ: '°', angle: '∠',
    ldots: '…', cdots: '…', dots: '…', quad: '  ', qquad: '    ', therefore: '∴', because: '∵', land: ' ∧ ', lor: ' ∨ ', neg: '¬', ell: 'ℓ', hbar: 'ħ', prime: '′', mid: ' | ',
    sin: 'sin ', cos: 'cos ', tan: 'tan ', cot: 'cot ', log: 'log ', ln: 'ln ', exp: 'exp ', lim: 'lim ', max: 'max ', min: 'min ', det: 'det ', gcd: 'gcd ', bmod: ' mod ',
    left: '', right: '', big: '', Big: '', bigg: '', Bigg: '', displaystyle: '', textstyle: '', limits: '', nolimits: ''
  };
  var WRAPPERS = { text: 1, textbf: 1, textit: 1, mathrm: 1, mathbf: 1, mathit: 1, mathsf: 1, mathbb: 1, mathcal: 1, operatorname: 1, boxed: 1 };

  /**
   * A simple formula as text with raised and lowered parts, or null when it
   * holds something that plain text cannot show (a matrix, for example).
   * Null means: leave the formula as it was written.
   */
  function formula(source) {
    var at = 0;
    var failed = false;

    function group() {
      while (source[at] === ' ') at += 1;
      if (source[at] === '{') { at += 1; return read('}'); }
      if (source[at] === '\\') return command();
      var one = source[at] || '';
      at += 1;
      return one ? [{ text: one }] : [];
    }
    function flat(runs) { return runs.map(function (run) { return run.text; }).join(''); }
    function side(runs) {
      var text = flat(runs).trim();
      return /^[\wΑ-ω.√∞π]*$/.test(text) && !runs.some(function (run) { return run.sup || run.sub; }) ? runs : [{ text: '(' }].concat(runs, [{ text: ')' }]);
    }
    function shift(kind) {
      return group().map(function (run) { var moved = { text: run.text.trim() }; if (moved.text !== '°') moved[kind] = true; return moved; });
    }
    function command() {
      at += 1;
      var name = /^[A-Za-z]+/.exec(source.slice(at));
      if (!name) { var sign = source[at] || ''; at += 1; return [{ text: /[,;: !]/.test(sign) ? (sign === '!' ? '' : ' ') : sign === '\\' ? ' ' : sign }]; }
      name = name[0];
      at += name.length;
      if (name === 'frac' || name === 'dfrac' || name === 'tfrac') { var top = side(group()); return top.concat([{ text: '/' }], side(group())); }
      if (name === 'sqrt') {
        if (source[at] === '[') { failed = true; return []; }
        return [{ text: '√' }].concat(side(group()));
      }
      if (WRAPPERS[name]) return group();
      if (Object.prototype.hasOwnProperty.call(SIGNS, name)) {
        if ((name === 'left' || name === 'right') && source[at] === '.') at += 1;
        return [{ text: SIGNS[name] }];
      }
      failed = true;
      return [];
    }
    function read(end) {
      var runs = [];
      while (at < source.length && source[at] !== end) {
        var sign = source[at];
        if (sign === '\\') runs = runs.concat(command());
        else if (sign === '^') { at += 1; runs = runs.concat(shift('sup')); }
        else if (sign === '_') { at += 1; runs = runs.concat(shift('sub')); }
        else if (sign === '{') { at += 1; runs = runs.concat(read('}')); }
        else if (sign === '&' || sign === '}') { failed = true; at += 1; }
        else { runs.push({ text: /[=<>]/.test(sign) ? ' ' + sign + ' ' : sign }); at += 1; }
      }
      if (end) { if (source[at] !== end) failed = true; at += 1; }
      return runs;
    }

    var result = read('');
    if (failed) return null;
    // One space where two signs met, and none at the ends.
    var text = '';
    result = join(result).map(function (run) {
      var copy = copyOf(run);
      copy.text = run.text.replace(/ +/g, ' ');
      if (/ $/.test(text) || !text) copy.text = copy.text.replace(/^ /, '');
      text += copy.text;
      return copy;
    }).filter(function (run) { return run.text; });
    if (result.length) result[result.length - 1].text = result[result.length - 1].text.replace(/ $/, '');
    return result.length ? result : null;
  }

  var LOOKS = ['bold', 'italic', 'strike', 'code', 'sup', 'sub', 'link'];
  function copyOf(run) { var copy = { text: run.text }; LOOKS.forEach(function (look) { if (run[look]) copy[look] = run[look]; }); return copy; }
  function sameLook(a, b) { return LOOKS.every(function (look) { return (a[look] || false) === (b[look] || false); }); }
  function join(runs) {
    return runs.reduce(function (list, run) {
      var last = list[list.length - 1];
      if (!run.text) return list;
      if (last && sameLook(last, run)) last.text += run.text; else list.push(copyOf(run));
      return list;
    }, []);
  }
  function plain(runs) { return runs.map(function (run) { return run.text; }).join(''); }

  function dress(runs, look, value) { return runs.map(function (run) { var copy = copyOf(run); copy[look] = value === undefined ? true : value; return copy; }); }

  /** A sum of money is not a formula: "$5 and $10". */
  function isFormula(text) { return /[\\^_=+{}<>]/.test(text) || /^[A-Za-z]$/.test(text); }

  // Each rule is tried at the place where the reader stands. The first that
  // fits wins. `before` is the character in front.
  var WORD = /[A-Za-z0-9\u00C0-\u024F\u0370-\u04FF]/;
  function markAt(text, at, before) {
    var rest = text.slice(at);
    var found;
    if (rest[0] === '\\') {
      if ((found = /^\\\(([\s\S]+?)\\\)/.exec(rest)) || (found = /^\\\[([\s\S]+?)\\\]/.exec(rest))) return { length: found[0].length, runs: formula(found[1]) };
      if ((found = /^\\([\\`*_{}\[\]()#+\-.!|~>$])/.exec(rest))) return { length: 2, runs: [{ text: found[1] }] };
      return null;
    }
    if (rest[0] === '`') {
      if ((found = /^(`{1,3})([\s\S]*?[^`])\1(?!`)/.exec(rest))) return { length: found[0].length, runs: [{ text: found[2].replace(/^ (.*[^ ].*) $/, '$1'), code: true }] };
      return null;
    }
    if (rest[0] === '$') {
      if ((found = /^\$\$([^$]+)\$\$/.exec(rest))) return { length: found[0].length, runs: formula(found[1]) };
      if ((found = /^\$([^\s$](?:[^$\n]*[^\s$])?)\$(?!\d)/.exec(rest)) && isFormula(found[1])) return { length: found[0].length, runs: formula(found[1]) };
      return null;
    }
    if (rest[0] === '!' && (found = /^!\[([^\]\n]*)\]\((https?:\/\/[^\s)]+)[^)\n]*\)/.exec(rest))) return { length: found[0].length, runs: [{ text: found[1] || cleanUrl(found[2]), link: cleanUrl(found[2]) }] };
    if (rest[0] === '[') {
      found = /^\[((?:[^\[\]\n]|\[[^\[\]\n]*\])+)\]\(<?((?:https?:\/\/|mailto:)(?:[^\s()<>]|\([^\s()<>]*\))+)>?(?:\s+"[^"\n]*")?\)/.exec(rest);
      return found ? { length: found[0].length, runs: dress(inline(found[1]).runs, 'link', cleanUrl(found[2])) } : null;
    }
    if (rest[0] === '<') {
      if ((found = /^<br\s*\/?>/i.exec(rest))) return { length: found[0].length, runs: [{ text: '\n' }] };
      if ((found = /^<(sup|sub|b|strong|i|em|s|del)>([\s\S]*?)<\/\1>/i.exec(rest))) {
        var looks = { sup: 'sup', sub: 'sub', b: 'bold', strong: 'bold', i: 'italic', em: 'italic', s: 'strike', del: 'strike' };
        return { length: found[0].length, runs: dress(inline(found[2]).runs, looks[found[1].toLowerCase()]) };
      }
      if ((found = /^<(https?:\/\/[^\s<>]+)>/.exec(rest))) return { length: found[0].length, runs: [{ text: cleanUrl(found[1]), link: cleanUrl(found[1]) }] };
      return null;
    }
    if (rest[0] === '~' && (found = /^~~(?=\S)([\s\S]*?\S)~~/.exec(rest))) return { length: found[0].length, runs: dress(inline(found[1]).runs, 'strike') };
    if (rest[0] === '*' || rest[0] === '_') {
      var mark = rest[0] === '*' ? '\\*' : '_';
      var inWord = WORD.test(before);
      if ((found = new RegExp('^' + mark + '{3}(?=\\S)([\\s\\S]*?\\S)' + mark + '{3}').exec(rest)) && !(inWord && mark === '_')) return { length: found[0].length, runs: dress(dress(inline(found[1]).runs, 'bold'), 'italic') };
      if ((found = new RegExp('^' + mark + '{2}(?=[^\\s*_]|' + mark + '(?=\\S)|[*_`\\[](?=\\S))([\\s\\S]*?[^\\s])' + mark + '{2}(?!' + mark + ')').exec(rest))) {
        var after = rest[found[0].length] || '';
        // 2**3**4 is a sum, and __init__ is a name.
        if (!(/\d/.test(before) && /^\d/.test(found[1])) && !(mark === '_' && (inWord || WORD.test(after) || /^[a-z]+$/.test(found[1])))) return { length: found[0].length, runs: dress(inline(found[1]).runs, 'bold') };
      }
      if ((found = new RegExp('^' + mark + '(?=[^\\s' + mark + '])((?:[^' + mark + '\\n]|' + mark + '{2}(?=\\S)[^' + mark + '\\n]+' + mark + '{2})*[^\\s' + mark + ']|(?:[^' + mark + '\\n]*' + mark + '{2}[^' + mark + '\\n]+' + mark + '{2}))' + mark + '(?!' + mark + ')').exec(rest)) && !inWord && !WORD.test(rest[found[0].length] || '')) return { length: found[0].length, runs: dress(inline(found[1]).runs, 'italic') };
    }
    return null;
  }

  /** A line as runs of text with one look each, and whether it held marks. */
  function inline(source) {
    var text = withoutCitations(source);
    var marked = text !== source;
    if (marked) text = text.replace(/ +([.,;:!?])/g, '$1').replace(/ {2,}/g, ' ').replace(/\s+$/, '');
    var runs = [];
    var at = 0;
    while (at < text.length) {
      var found = markAt(text, at, text[at - 1] || '');
      if (found && found.runs) {
        runs = runs.concat(found.runs);
        at += found.length;
        marked = true;
      } else {
        // A formula that cannot be shown stays whole, as it was written.
        var length = found ? found.length : 1;
        runs.push({ text: text.slice(at, at + length) });
        at += length;
      }
    }
    return { runs: join(runs), marked: marked };
  }

  function cells(line) {
    var text = line.trim().replace(/^\|/, '').replace(/([^\\]|^)\|$/, '$1');
    var list = [''];
    for (var at = 0, code = false; at < text.length; at += 1) {
      if (text[at] === '\\' && text[at + 1] === '|') { list[list.length - 1] += '|'; at += 1; }
      else if (text[at] === '|' && !code) list.push('');
      else { if (text[at] === '`') code = !code; list[list.length - 1] += text[at]; }
    }
    return list.map(function (cell) { return cell.trim(); });
  }
  var TABLE_LINE = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;

  var ITEM = /^([ \t\u00A0]*)([-*+•‣◦]|\d{1,3}[.)])[ \t\u00A0]+(.*)$/;
  var TICK = /^(?:\[([ xX])\]|([☐☑☒✅]))[ \t]+(.*)$/;

  function parseLines(lines) {
    var blocks = [];
    var indents = [];
    var at = 0;
    function add(block, from, to, marked) { block.from = from; block.to = to; block.marked = marked; blocks.push(block); }
    function width(space) { return space.replace(/\t/g, '    ').length; }

    while (at < lines.length) {
      var line = lines[at];
      var found;
      if (!line.trim()) { add({ type: 'blank' }, at, at, false); at += 1; continue; }

      if ((found = /^\s*(`{3,}|~{3,})\s*([\w+#.-]*)[^`]*$/.exec(line))) {
        var end = at + 1;
        while (end < lines.length && !(lines[end].trim().indexOf(found[1]) === 0 && !lines[end].trim().replace(/[`~]/g, ''))) end += 1;
        if (end < lines.length) {
          var pad = /^\s*/.exec(line)[0].length;
          var code = lines.slice(at + 1, end).map(function (row) { return row.slice(Math.min(pad, /^\s*/.exec(row)[0].length)); }).join('\n');
          add({ type: 'code', text: code, language: found[2] }, at, end, true);
          at = end + 1;
          continue;
        }
      }

      if ((found = /^\s*(\$\$|\\\[)\s*(.*)$/.exec(line))) {
        var close = found[1] === '$$' ? '$$' : '\\]';
        var last = at;
        var body = found[2];
        while (body.indexOf(close) < 0 && last + 1 < lines.length && last - at < 12) { last += 1; body += ' ' + lines[last]; }
        var stop = body.indexOf(close);
        if (stop > 0 && !body.slice(stop + 2).trim()) {
          var runs = formula(body.slice(0, stop).trim());
          if (runs) { indents = []; add({ type: 'formula', runs: runs }, at, last, true); at = last + 1; continue; }
          for (var skip = at; skip <= last; skip += 1) add({ type: 'paragraph', level: 0, runs: [{ text: lines[skip] }] }, skip, skip, false);
          at = last + 1;
          continue;
        }
      }

      if (line.indexOf('|') >= 0 && at + 1 < lines.length && lines[at + 1].indexOf('|') >= 0 && TABLE_LINE.test(lines[at + 1]) && cells(line).length === cells(lines[at + 1]).length) {
        var rows = [cells(line)];
        var align = cells(lines[at + 1]).map(function (cell) { return /^:.*:$/.test(cell) ? 'center' : /:$/.test(cell) ? 'right' : ''; });
        var row = at + 2;
        while (row < lines.length && lines[row].trim() && lines[row].indexOf('|') >= 0) { rows.push(cells(lines[row])); row += 1; }
        rows = rows.map(function (list) { return align.map(function (none, column) { return inline(list[column] || '').runs; }); });
        indents = [];
        add({ type: 'table', rows: rows, align: align }, at, row - 1, true);
        at = row;
        continue;
      }

      if (/^\s*(?:(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,})$/.test(line)) { indents = []; add({ type: 'rule' }, at, at, true); at += 1; continue; }

      if ((found = /^\s{0,3}(#{1,6})\s+(.+?)(?:\s+#+)?\s*$/.exec(line))) {
        indents = [];
        // A heading is bold by itself.
        var title = inline(found[2]).runs.map(function (run) { var copy = copyOf(run); delete copy.bold; return copy; });
        add({ type: 'heading', level: found[1].length, runs: join(title) }, at, at, true);
        at += 1;
        continue;
      }

      if ((found = /^\s*>\s?(.*)$/.exec(line))) { indents = []; add({ type: 'quote', runs: inline(found[1].replace(/^(?:>\s?)+/, '')).runs }, at, at, true); at += 1; continue; }

      if ((found = ITEM.exec(line)) && found[3]) {
        var indent = width(found[1]);
        while (indents.length && indents[indents.length - 1] > indent) indents.pop();
        if (!indents.length || indents[indents.length - 1] < indent) indents.push(indent);
        var tick = TICK.exec(found[3]);
        add({
          type: 'item', ordered: /\d/.test(found[2]), number: parseInt(found[2], 10) || 0, level: Math.min(indents.length - 1, 8),
          ticked: tick ? /[xX☑☒✅]/.test(tick[1] || tick[2]) : null, runs: inline(tick ? tick[3] : found[3]).runs
        }, at, at, true);
        at += 1;
        continue;
      }

      var space = width(/^\s*/.exec(line)[0]);
      var inItem = indents.length && space >= 2;
      if (!inItem) indents = [];
      var words = inline(line.replace(/\s+$/, '').replace(/\\$/, ''));
      if (inItem && words.runs.length) words.runs[0].text = words.runs[0].text.replace(/^\s+/, '');
      add({ type: 'paragraph', level: inItem ? indents.length : 0, runs: words.runs }, at, at, words.marked);
      at += 1;
    }
    return blocks;
  }

  /** Whether a text reads from right to left: its first letter decides. */
  function isRtl(text) {
    var letter = /[A-Za-z\u00C0-\u024F\u0370-\u08FF\uFB1D-\uFEFC\u0900-\u0DFF\u0E00-\u0E7F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/.exec(text);
    return Boolean(letter) && /[\u0590-\u08FF\uFB1D-\uFEFC]/.test(letter[0]);
  }

  return { parseLines: parseLines, inline: inline, formula: formula, plain: plain, isRtl: isRtl };
})();
export default TidyParser;
