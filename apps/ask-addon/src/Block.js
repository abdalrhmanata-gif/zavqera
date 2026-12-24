// What goes into the email. No Google service is used here, so it can be tested
// outside Google (apps/web/test/ask-addon.test.mjs).

var AskBlock = (function () {
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function escape(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /** The day a date picker returns (midnight, UTC) as 2026-12-30, or "". */
  function day(ms) {
    var date = new Date(Number(ms));
    return ms === undefined || ms === null || ms === '' || isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
  }

  /** 2026-12-30 as "30 Dec 2026", which no country reads as another day. */
  function dayInWords(value) {
    var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
    return parts ? Number(parts[3]) + ' ' + MONTHS[Number(parts[2]) - 1] + ' ' + parts[1] : '';
  }

  function button(link, state, word, background) {
    return '<td style="padding:0 8px 0 0"><a href="' + escape(link) + '#' + state + '" target="_blank" style="display:inline-block;padding:12px 22px;border-radius:12px;background:' + background + ';color:#0f2f3a;font-size:16px;font-weight:bold;text-decoration:none">' + word + '</a></td>';
  }

  /** ask: { what, due, proof }. The buttons only open the page: nothing is answered until the person presses there. */
  function html(ask, link) {
    var facts = [];
    if (ask.due) facts.push('By ' + escape(dayInWords(ask.due)));
    if (ask.proof) facts.push('To show it is done: ' + escape(ask.proof));
    return '<br><table cellpadding="0" cellspacing="0" role="presentation" style="border:1px solid #c3d8dc;border-radius:16px;font-family:Arial,sans-serif;color:#0f2f3a"><tr><td style="padding:18px 20px">'
      + '<div style="font-size:18px;font-weight:bold;line-height:1.35">' + escape(ask.what) + '</div>'
      + (facts.length ? '<div style="font-size:14px;line-height:1.5;padding-top:4px;color:#4b6470">' + facts.join('<br>') + '</div>' : '')
      + '<table cellpadding="0" cellspacing="0" role="presentation" style="margin-top:14px"><tr>'
      + button(link, 'done', 'Done', '#5fd0be') + button(link, 'doing', 'On it', '#ffd166') + button(link, 'cannot', 'Can&#39;t', '#e6ebec')
      + '</tr></table>'
      + '<div style="font-size:12px;padding-top:12px;color:#4b6470">Answer with one tap, no account needed. <a href="https://zavqera.com/ask?from=email" target="_blank" style="color:#0b7a73">Ask someone the same way</a></div>'
      + '</td></tr></table><br>';
  }

  return { escape: escape, day: day, dayInWords: dayInWords, html: html };
})();

if (typeof module !== 'undefined') module.exports = AskBlock;
