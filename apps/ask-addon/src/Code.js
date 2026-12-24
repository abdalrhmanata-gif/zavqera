// One-tap Answers: a Gmail add-on that puts one request with three buttons
// (Done, On it, Can't) into the email being written, and shows the answers.
//
// It can't read mail. It asks Google for three things: to run, to write into
// the draft the person has open, and to talk to zavqera.com. What is stored:
// the person's own requests and name, in their own Google account, so that the
// answers can be found again.

var API = 'https://zavqera.com/api/ask';
var PAGE = 'https://zavqera.com/ask/';
var PRIVACY = 'https://zavqera.com/privacy#one-tap-answers';
var KEPT = 20;
var SHOWN = 10;
var STATES = { waiting: 'No answer yet', doing: 'On it', done: 'Done', cannot: 'Can\'t do it' };
var ICONS = { waiting: 'schedule', doing: 'arrow_forward', done: 'check_circle', cannot: 'cancel' };
var ERRORS = {
  INVALID: 'Write your name and what you need.',
  LINK: 'A request can\'t hold a web address. That protects people from fraud.',
  BUSY: 'Too many requests are being made right now. Try again in a little while.',
  UNAVAILABLE: 'That did not work. Try again in a moment.'
};

// ---- Entry points -------------------------------------------------------

function onHome() { return homeCard_(); }
function onCompose() { return [formCard_('insertAsk', 'Put it in my email')]; }

// ---- Screens ------------------------------------------------------------

function formCard_(action, label) {
  var name = store_().getProperty('name') || '';
  var section = CardService.newCardSection()
    .addWidget(CardService.newTextInput().setFieldName('what').setTitle('What do you need from them?').setHint('For example: Send me the signed lease').setMultiline(true))
    .addWidget(CardService.newTextInput().setFieldName('asker').setTitle('Your name').setValue(name))
    .addWidget(CardService.newDatePicker().setFieldName('due').setTitle('By when? (optional)'))
    .addWidget(CardService.newTextInput().setFieldName('proof').setTitle('What will show it is done? (optional)').setHint('For example: the receipt number'));
  var press = CardService.newAction().setFunctionName(action);
  var button = CardService.newTextButton().setText(label).setTextButtonStyle(CardService.TextButtonStyle.FILLED);
  if (action === 'draftAsk') button.setComposeAction(press, CardService.ComposedEmailType.STANDALONE_DRAFT);
  else button.setOnClickAction(press);
  section.addWidget(button)
    .addWidget(CardService.newTextParagraph().setText('They answer with one tap: Done, On it, or Can\'t. No account for them. Anyone who gets the email can see the request and answer it. It is kept on zavqera.com and deleted 60 days after the last change. <a href="' + PRIVACY + '">Privacy</a>'));
  return CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle('Stop chasing. Ask once.'))
    .addSection(section).build();
}

function homeCard_() {
  var asks = saved_();
  var card = CardService.newCardBuilder().setHeader(CardService.newCardHeader().setTitle('Stop chasing. Ask once.'));
  card.addSection(CardService.newCardSection()
    .addWidget(CardService.newTextParagraph().setText('Put one request with three buttons into an email: Done, On it, Can\'t. The answer shows up here. This add-on can\'t read your mail. <a href="' + PRIVACY + '">Privacy</a>'))
    .addWidget(CardService.newTextButton().setText('Ask someone').setTextButtonStyle(CardService.TextButtonStyle.FILLED)
      .setOnClickAction(CardService.newAction().setFunctionName('openForm'))));
  if (asks.length) {
    var section = CardService.newCardSection().setHeader('Your requests');
    var states = look_(asks.slice(0, SHOWN));
    asks.slice(0, SHOWN).forEach(function (ask, index) {
      var seen = states[index];
      if (seen === 'gone') return;
      section.addWidget(CardService.newDecoratedText()
        .setStartIcon(CardService.newIconImage().setMaterialIcon(CardService.newMaterialIcon().setName(seen ? ICONS[seen.state] : 'help')))
        .setText(AskBlock.escape(ask.what)).setWrapText(true)
        .setBottomLabel(seen ? STATES[seen.state] + (seen.note ? ': ' + seen.note : '') : 'Could not look just now')
        .setOnClickAction(CardService.newAction().setFunctionName('openAsk').setParameters({ code: ask.code })));
    });
    section.addWidget(CardService.newTextButton().setText('Look again').setOnClickAction(CardService.newAction().setFunctionName('refreshHome')));
    card.addSection(section);
  }
  return card.build();
}

function openForm() { return push_(formCard_('draftAsk', 'Write the email')); }
function refreshHome() { return CardService.newActionResponseBuilder().setNavigation(CardService.newNavigation().updateCard(homeCard_())).build(); }

function openAsk(event) {
  var code = event.commonEventObject.parameters.code;
  var ask = saved_().filter(function (item) { return item.code === code; })[0];
  if (!ask) return refreshHome();
  var seen = look_([ask])[0];
  var section = CardService.newCardSection()
    .addWidget(CardService.newTextParagraph().setText('<b>' + AskBlock.escape(ask.what) + '</b>'))
    .addWidget(CardService.newTextParagraph().setText(!seen || seen === 'gone' ? 'Could not look just now' : STATES[seen.state] + (seen.note ? ': ' + AskBlock.escape(seen.note) : '')))
    .addWidget(CardService.newButtonSet()
      .addButton(CardService.newTextButton().setText('Open').setOpenLink(CardService.newOpenLink().setUrl(PAGE + code + '#watch')))
      .addButton(CardService.newTextButton().setText('Delete for both').setOnClickAction(CardService.newAction().setFunctionName('deleteAsk').setParameters({ code: code }))));
  return push_(CardService.newCardBuilder().addSection(section).build());
}

// ---- What the buttons do ------------------------------------------------

/** From the compose window: into the draft that is open. */
function insertAsk(event) {
  var made = make_(event);
  if (made.error) return say_(ERRORS[made.error] || ERRORS.UNAVAILABLE);
  return CardService.newUpdateDraftActionResponseBuilder()
    .setUpdateDraftBodyAction(CardService.newUpdateDraftBodyAction()
      .addUpdateContent(AskBlock.html(made.ask, made.link), CardService.ContentType.MUTABLE_HTML)
      .setUpdateType(CardService.UpdateDraftBodyType.IN_PLACE_INSERT))
    .build();
}

/** From the side panel: a new draft. The person adds who it goes to and sends it. */
function draftAsk(event) {
  // Without this token Google refuses the draft, so nothing is made before it.
  var token = (event.gmail && event.gmail.accessToken) || (event.messageMetadata && event.messageMetadata.accessToken);
  if (!token) throw new Error('Press Compose in Gmail, then the green ZAVQERA button beside Send.');
  GmailApp.setCurrentMessageAccessToken(token);
  var made = make_(event);
  if (made.error) throw new Error(ERRORS[made.error] || ERRORS.UNAVAILABLE);
  var draft = GmailApp.createDraft('', made.ask.what.slice(0, 120), made.ask.what + '\n\nAnswer with one tap: ' + made.link, { htmlBody: AskBlock.html(made.ask, made.link) });
  return CardService.newComposeActionResponseBuilder().setGmailDraft(draft).build();
}

function deleteAsk(event) {
  var code = event.commonEventObject.parameters.code;
  var ask = saved_().filter(function (item) { return item.code === code; })[0];
  if (ask) {
    var result = call_({ action: 'delete', code: code, secret: ask.secret });
    if (result.error) return say_(ERRORS.UNAVAILABLE);
    save_(saved_().filter(function (item) { return item.code !== code; }));
  }
  return CardService.newActionResponseBuilder().setNavigation(CardService.newNavigation().popToRoot().updateCard(homeCard_()))
    .setNotification(CardService.newNotification().setText('Deleted')).build();
}

// ---- Helpers ------------------------------------------------------------

function make_(event) {
  var inputs = (event.commonEventObject && event.commonEventObject.formInputs) || {};
  var text = function (name) { var input = inputs[name]; return input && input.stringInputs ? String(input.stringInputs.value[0] || '').trim() : ''; };
  var due = inputs.due && inputs.due.dateInput ? AskBlock.day(inputs.due.dateInput.msSinceEpoch) : '';
  var ask = { what: text('what').replace(/\s+/g, ' ').slice(0, 200), asker: text('asker').slice(0, 40), proof: text('proof').slice(0, 80), due: due };
  if (!ask.what || !ask.asker) return { error: 'INVALID' };
  var made = call_({ action: 'make', via: 'gmail', what: ask.what, asker: ask.asker, proof: ask.proof, due: ask.due });
  if (made.error || !made.code) return { error: made.error || 'UNAVAILABLE' };
  store_().setProperty('name', ask.asker);
  save_([{ code: made.code, secret: made.secret, what: ask.what }].concat(saved_()));
  return { ask: ask, link: made.link };
}

function request_(body) { return { url: API, method: 'post', contentType: 'application/json', payload: JSON.stringify(body), muteHttpExceptions: true }; }
function read_(response) { try { return JSON.parse(response.getContentText()); } catch (problem) { return { error: 'UNAVAILABLE' }; } }
function call_(body) {
  try { var request = request_(body); return read_(UrlFetchApp.fetch(request.url, request)); } catch (problem) { return { error: 'UNAVAILABLE' }; }
}
/** For each request: what it says now, "gone", or null when it could not be read. */
function look_(asks) {
  try {
    return UrlFetchApp.fetchAll(asks.map(function (ask) { return request_({ action: 'look', code: ask.code }); })).map(function (response) {
      var seen = read_(response);
      return seen.ask || (seen.error === 'NOT_FOUND' ? 'gone' : null);
    });
  } catch (problem) { return asks.map(function () { return null; }); }
}

function store_() { return PropertiesService.getUserProperties(); }
// One property holds 9 KB at most: twenty short requests stay well below it.
function saved_() { try { return JSON.parse(store_().getProperty('asks') || '[]'); } catch (problem) { return []; } }
function save_(asks) {
  var kept = asks.slice(0, KEPT).map(function (ask) { return { code: ask.code, secret: ask.secret, what: ask.what.slice(0, 90) }; });
  store_().setProperty('asks', JSON.stringify(kept));
}

function push_(card) { return CardService.newActionResponseBuilder().setNavigation(CardService.newNavigation().pushCard(card)).build(); }
function say_(text) { return CardService.newActionResponseBuilder().setNotification(CardService.newNotification().setText(text)).build(); }
