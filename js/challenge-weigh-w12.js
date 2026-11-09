/**
 * Week 12 What's It Weigh Wednesday — Care With Intention.
 * Five choice questions. Closest overall wins, up to 9 bonus points.
 *
 * Opens Wed Nov 18 6:00 AM ET through Sun Nov 22 8:00 PM ET.
 * Edits allowed until the deadline. Official answers post when Sunday scoring runs.
 * Preview: ?weighW12Preview=1 or #weighW12Preview=1
 * Reset dismiss: ?weighW12Reset=1 or #weighW12Reset=1
 */
(function () {
  var CHALLENGE_ID = 'horsemanship-2026';
  var CONTEST_ID = 'weigh-wednesday-w12';
  var FIELD = 'weighWednesdayW12';
  var STORAGE_DISMISS = 'thcWeighW12Dismissed_v1';
  var PENDING_KEY = 'thcWeighW12PendingGuesses';
  var OPEN_MS = Date.parse('2026-11-18T06:00:00-05:00');
  var CLOSE_MS = Date.parse('2026-11-22T20:00:00-05:00');
  var CARD_RETIRE_MS = CLOSE_MS + 4 * 24 * 60 * 60 * 1000;
  var SHOW_DELAY_MS = 900;
  var DOOR_SIGNIN = 'horsemanship-challenge.html?signin=1#register';
  var PREVIEW_KEY = 'thc-hc-preview-2026';

  var ITEMS = [
    {
      id: 'kitWeight',
      kind: 'choice',
      unit: 'exact',
      group: 'The mystery weigh-in',
      detail: 'This week’s mystery item is Shelayne Fico’s doTERRA Nature’s Rx kit.',
      detailAfter:
        'Then use the weigh-in photo to make your best guess: What did Shelayne’s exact kit weigh, box and all?',
      link: {
        href: 'https://shelaynefico.com/natures-rx-weigh-it-wednesday',
        label: 'Get a closer look at the kit and what’s inside on Shelayne’s website',
      },
      photos: [
        {
          src: 'Images/challenge/weigh-w12-natures-rx-blur.png',
          alt: 'doTERRA Nature’s Rx kit sitting on a kitchen scale. The scale display is blurred.',
        },
        {
          src: 'Images/challenge/weigh-w12-natures-rx-kit.jpg',
          alt: 'doTERRA Nature’s Rx kit with the bottles set out beside the open box',
        },
      ],
      choices: [
        { value: 1, label: '1 lb 2.1 oz' },
        { value: 2, label: '1 lb 8.5 oz' },
        { value: 3, label: '1 lb 12.9 oz' },
        { value: 4, label: '2 lb 2.9 oz' },
      ],
    },
    {
      id: 'frontLegs',
      kind: 'choice',
      unit: 'exact',
      group: 'Where does your horse carry its weight?',
      detail:
        'During your hand walk, take a moment to watch how your horse loads its front and hind legs. Approximately what percentage of a horse’s body weight is typically carried by its front legs?',
      choices: [
        { value: 1, label: '45%' },
        { value: 2, label: '50%' },
        { value: 3, label: '60%' },
        { value: 4, label: '70%' },
      ],
    },
    {
      id: 'haySample',
      kind: 'choice',
      unit: 'exact',
      group: 'What does a one-pound hay sample represent?',
      detail:
        'You’re feeding hay from two different cuttings. The lab asks for about a pound of hay per sample. If you want to know how the two cuttings compare, how should you prepare the samples?',
      choices: [
        { value: 1, label: 'Take one pound from a single bale of each cutting so each sample weighs the same.' },
        {
          value: 2,
          label:
            'Take 15–20 cores from randomly chosen bales in each cutting. Mix the cores from each cutting separately and send a labeled sample from each.',
        },
        {
          value: 3,
          label:
            'Take cores from both cuttings and combine them into one pound so the lab can report results for each cutting.',
        },
        {
          value: 4,
          label: 'Pull a pound of the leafiest hay from each cutting so the lab tests the parts your horse is most likely to eat.',
        },
      ],
    },
    {
      id: 'dryMatter',
      kind: 'choice',
      unit: 'exact',
      group: 'What’s left without the water?',
      detail: 'If 10 lb of hay as fed is 90% dry matter, how many pounds are dry matter?',
      choices: [
        { value: 1, label: '1 lb' },
        { value: 2, label: '8 lb' },
        { value: 3, label: '10 lb' },
        { value: 4, label: '9 lb' },
      ],
    },
    {
      id: 'sweatLoss',
      kind: 'choice',
      unit: 'exact',
      group: 'How much weight can a horse sweat out?',
      detail:
        'Your GPS ride tells you how far you went, but it doesn’t tell you how much fluid your horse lost. During light to moderate work, approximately what percentage of its body weight might a horse lose through sweat?',
      choices: [
        { value: 1, label: '0.2% to 3%' },
        { value: 2, label: '3% to 5%' },
        { value: 3, label: '5% to 7%' },
        { value: 4, label: '7% to 10%' },
      ],
    },
  ];

  var firebaseConfig = {
    apiKey: 'AIzaSyCpSLt4otffRYi3PUDrr_HvTXZrEtOeUzY',
    authDomain: 'thc-native.firebaseapp.com',
    projectId: 'thc-native',
    storageBucket: 'thc-native.firebasestorage.app',
    messagingSenderId: '542948479136',
    appId: '1:542948479136:web:80f6bb4ae1740a3a8439c5',
  };

  function readParams() {
    var search = new URLSearchParams(window.location.search || '');
    var hash = String(window.location.hash || '').replace(/^#/, '');
    var fromHash = new URLSearchParams(hash);
    return {
      get: function (key) {
        return search.get(key) || fromHash.get(key);
      },
    };
  }

  var params = readParams();
  var preview =
    params.get('weighW12Preview') === '1' ||
    params.get('preview') === PREVIEW_KEY ||
    params.get('unlockAll') === '1';
  if (params.get('weighW12Reset') === '1') {
    try {
      localStorage.removeItem(STORAGE_DISMISS);
    } catch (e) {}
  }

  var auth = null;
  var db = null;
  var dialog = null;
  var form = null;
  var statusEl = null;
  var currentUser = null;
  var hasSubmitted = false;
  var myPlace = 0;
  var myAvgPct = null;
  var myGuesses = null;
  var officialActuals = null;

  function inWindow() {
    if (preview) return true;
    var t = Date.now();
    return t >= OPEN_MS && t <= CLOSE_MS;
  }
  function windowClosed() {
    if (preview) return false;
    return Date.now() > CLOSE_MS;
  }
  function windowNotOpenYet() {
    if (preview) return false;
    return Date.now() < OPEN_MS;
  }
  function cardRetired() {
    if (preview) return false;
    return Date.now() > CARD_RETIRE_MS;
  }
  function wasDismissed() {
    try {
      return localStorage.getItem(STORAGE_DISMISS) === '1';
    } catch (e) {
      return false;
    }
  }
  function markDismissedLocal() {
    try {
      localStorage.setItem(STORAGE_DISMISS, '1');
    } catch (e) {}
  }

  function ordinal(n) {
    var place = Number(n);
    if (!place || place < 1) return '';
    var mod100 = place % 100;
    if (mod100 >= 11 && mod100 <= 13) return place + 'th';
    switch (place % 10) {
      case 1:
        return place + 'st';
      case 2:
        return place + 'nd';
      case 3:
        return place + 'rd';
      default:
        return place + 'th';
    }
  }
  function formatAvgOff(pct) {
    var n = Number(pct);
    if (isNaN(n) || n < 0) return '';
    return n.toFixed(1) + ' average off';
  }
  function personalResultNote() {
    if (!myPlace || myAvgPct == null || isNaN(Number(myAvgPct))) return '';
    return 'You placed ' + ordinal(myPlace) + ' · ' + formatAvgOff(myAvgPct) + '.';
  }
  function answersRevealed() {
    return windowClosed() && !!officialActuals;
  }
  function isChoice(item) {
    return item && item.kind === 'choice';
  }
  function fieldName(item) {
    if (item.unit === 'percent') return item.id + '-pct';
    if (item.unit === 'dollars') return item.id + '-dollars';
    if (item.unit === 'pounds') return item.id + '-lb';
    if (item.unit === 'inches') return item.id + '-in';
    if (item.unit === 'grams') return item.id + '-g';
    return item.id;
  }
  function storedNumber(item, row) {
    if (row == null) return NaN;
    if (typeof row === 'number') return row;
    if (typeof row !== 'object') return NaN;
    if (item.unit === 'pounds') return Number(row.lb);
    if (item.unit === 'inches') return Number(row.inches);
    if (item.unit === 'percent') return Number(row.pct);
    if (item.unit === 'dollars') return Number(row.dollars);
    if (item.unit === 'grams') return Number(row.grams);
    return Number(row.choice != null ? row.choice : row.value);
  }
  function payloadFor(item, n) {
    if (item.unit === 'pounds') return { lb: n };
    if (item.unit === 'inches') return { inches: n };
    if (item.unit === 'percent') return { pct: n };
    if (item.unit === 'dollars') return { dollars: n };
    if (item.unit === 'grams') return { grams: n };
    return { choice: n };
  }
  function choiceLabel(item, n) {
    if (!item.choices) return '';
    for (var i = 0; i < item.choices.length; i++) {
      if (Math.abs(Number(item.choices[i].value) - n) < 1e-9) return item.choices[i].label;
    }
    return '';
  }
  function formatNumber(n, digits) {
    var num = Number(n);
    if (isNaN(num)) return '';
    return num.toFixed(digits);
  }
  function formatOfficialValue(item, row) {
    if (row && typeof row === 'object' && row.display) return String(row.display);
    var n = storedNumber(item, row);
    if (isNaN(n)) return '—';
    if (isChoice(item)) return choiceLabel(item, n) || String(n);
    if (item.unit === 'percent') return formatNumber(n, 2) + '%';
    if (item.unit === 'dollars') return '$' + formatNumber(n, 2);
    if (item.unit === 'grams') {
      var grams = Math.abs(n - Math.round(n)) < 0.001 ? String(Math.round(n)) : formatNumber(n, 2);
      return grams + ' g';
    }
    if (item.unit === 'inches') return formatNumber(n, item.decimals || 0) + ' in';
    return formatNumber(n, item.decimals != null ? item.decimals : 2) + ' lb';
  }
  function guessValue(item) {
    if (!myGuesses || myGuesses[item.id] == null) return null;
    var n = storedNumber(item, myGuesses[item.id]);
    return isNaN(n) ? null : n;
  }
  function guessSuffix(item, yours) {
    if (yours == null) return '';
    var label = formatOfficialValue(item, payloadFor(item, yours));
    if (!label) return '';
    return ' · your guess ' + label;
  }
  function setOfficial(actuals) {
    if (!actuals || typeof actuals !== 'object') return;
    officialActuals = actuals;
    renderAnswers();
    updateCards();
  }

  function answersPanelHtml() {
    return (
      '<div class="weigh-answers" data-weigh-answers hidden>' +
      '<p class="weigh-answers__title">Official answers</p>' +
      '<ul class="weigh-answers__list" data-weigh-answers-list></ul>' +
      '</div>'
    );
  }
  function renderAnswers() {
    if (!form) return;
    var panel = form.querySelector('[data-weigh-answers]');
    var list = form.querySelector('[data-weigh-answers-list]');
    var hint = form.querySelector('.weigh-form__hint');
    if (!panel || !list) return;
    if (!answersRevealed()) {
      panel.hidden = true;
      if (hint) {
        hint.textContent =
          'Answer all five questions. Official answers post here Sunday at 8:00 PM ET when scores go up.';
      }
      return;
    }
    panel.hidden = false;
    list.innerHTML = ITEMS.map(function (item) {
      var yours = guessValue(item);
      var row = officialActuals[item.id] || {};
      var photo = '';
      if (row.revealPhoto && row.revealPhoto.src) {
        photo =
          '<img class="weigh-answers__photo" src="' +
          escapeHtml(row.revealPhoto.src) +
          '" alt="' +
          escapeHtml(row.revealPhoto.alt || 'Scale close-up from the weigh-in') +
          '">';
      }
      var source = '';
      if (row.sourceUrl && row.sourceLabel) {
        source =
          '<a class="weigh-answers__source" href="' +
          escapeHtml(row.sourceUrl) +
          '" target="_blank" rel="noopener noreferrer">' +
          escapeHtml(row.sourceLabel) +
          '</a>';
      }
      return (
        '<li class="weigh-answers__row">' +
        '<span class="weigh-answers__label">' +
        escapeHtml(item.group) +
        '</span>' +
        '<span class="weigh-answers__values"><span class="weigh-answers__official">' +
        escapeHtml(formatOfficialValue(item, row)) +
        '</span>' +
        guessSuffix(item, yours) +
        (source ? '<br>' + source : '') +
        '</span>' +
        photo +
        '</li>'
      );
    }).join('');
    if (hint) hint.textContent = 'Official answers posted when this week scored Sunday at 8:00 PM ET.';
  }
  function loadContestReveal() {
    if (!windowClosed() || !db) return;
    db.collection('challengeContests')
      .doc(CONTEST_ID)
      .get()
      .then(function (snap) {
        if (!snap.exists) return;
        var data = snap.data() || {};
        if (!data.scoredAt && !data.scoredAtMs) return;
        setOfficial(data.revealedActuals || data.actuals);
      })
      .catch(function () {});
  }

  function guessesFromRegistration(data) {
    var block = data && data[FIELD];
    if (!block || !block.guesses) return null;
    return block.guesses;
  }
  function isCompleteGuesses(guesses) {
    if (!guesses) return false;
    return ITEMS.every(function (item) {
      var n = storedNumber(item, guesses[item.id]);
      return !isNaN(n) && n >= 0 && (!isChoice(item) || !!choiceLabel(item, n));
    });
  }

  function ensureFirebase() {
    if (typeof firebase === 'undefined') return false;
    if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
    auth = firebase.auth();
    db = firebase.firestore();
    return true;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function choiceFieldsHtml(item) {
    return (
      '<fieldset class="weigh-choices" aria-label="' +
      escapeHtml(item.group) +
      '">' +
      item.choices
        .map(function (choice, idx) {
          return (
            '<label class="weigh-choice"><input type="radio" name="' +
            item.id +
            '" value="' +
            choice.value +
            '"' +
            (idx === 0 ? ' required' : '') +
            '><span>' +
            escapeHtml(choice.label) +
            '</span></label>'
          );
        })
        .join('') +
      '</fieldset>'
    );
  }

  function numberFieldHtml(item) {
    var suffix =
      item.unit === 'percent'
        ? '%'
        : item.unit === 'dollars'
          ? '$'
          : item.unit === 'grams'
            ? 'g'
            : item.unit === 'inches'
              ? 'in'
              : 'lb';
    var max = item.max || '20000';
    var step = item.step || '1';
    var decimal = step !== '1';
    return (
      '<label class="weigh-item__field"><span>' +
      suffix +
      '</span>' +
      '<input class="form-input" type="number" name="' +
      fieldName(item) +
      '" min="0" max="' +
      max +
      '" step="' +
      step +
      '" inputmode="' +
      (decimal ? 'decimal' : 'numeric') +
      '" required></label>'
    );
  }

  function productHtml(item) {
    var before = escapeHtml(item.detail || '');
    var after = escapeHtml(item.detailAfter || '');
    var anchor = '';
    if (item.link) {
      anchor =
        '<a href="' +
        escapeHtml(item.link.href) +
        '" target="_blank" rel="noopener noreferrer">' +
        escapeHtml(item.link.label) +
        '</a>';
    }
    return [before, anchor, after].filter(Boolean).join(' ');
  }

  function photosHtml(item) {
    var photos = item.photos || (item.photo ? [{ src: item.photo, alt: item.photoAlt || item.group }] : []);
    if (!photos.length) return '';
    var imgs = photos
      .map(function (photo) {
        return (
          '<img class="weigh-item__photo" src="' +
          escapeHtml(photo.src) +
          '" alt="' +
          escapeHtml(photo.alt || item.group) +
          '">'
        );
      })
      .join('');
    if (photos.length === 1) return imgs;
    return '<div class="weigh-item__photos weigh-item__photos--contain">' + imgs + '</div>';
  }

  function itemRowsHtml() {
    return ITEMS.map(function (item, idx) {
      var choice = isChoice(item);
      var photo = photosHtml(item);
      return (
        '<div class="weigh-item ' +
        (choice ? 'weigh-item--choice' : 'weigh-item--number') +
        (photo ? ' weigh-item--photo' : '') +
        '">' +
        '<div class="weigh-item__num">' +
        (idx + 1) +
        '</div>' +
        '<div class="weigh-item__copy">' +
        '<p class="weigh-item__vessel">' +
        escapeHtml(item.group) +
        '</p>' +
        '<p class="weigh-item__product">' +
        productHtml(item) +
        '</p>' +
        photo +
        '</div>' +
        '<div class="weigh-item__fields">' +
        (choice ? choiceFieldsHtml(item) : numberFieldHtml(item)) +
        '</div>' +
        '</div>'
      );
    }).join('');
  }

  function ensureDialog() {
    dialog = document.getElementById('thc-dialog-weigh-w12');
    if (dialog) {
      form = dialog.querySelector('#weigh-w12-form');
      statusEl = dialog.querySelector('#weigh-w12-status');
      return dialog;
    }
    dialog = document.createElement('dialog');
    dialog.id = 'thc-dialog-weigh-w12';
    dialog.className = 'thc-dialog thc-dialog--challenge thc-dialog--weigh';
    dialog.innerHTML =
      '<div class="thc-dialog__inner thc-dialog__inner--challenge">' +
      '<button type="button" class="thc-dialog-close" data-weigh-w12-dismiss aria-label="Close">&times;</button>' +
      '<div class="thc-dialog__body weigh-dialog__body">' +
      '<p class="thc-dialog__eyebrow">Mid-week bonus · up to 9 points</p>' +
      '<h2 class="thc-dialog__title">What’s It Weigh Wednesday</h2>' +
      '<p class="thc-dialog__text">Five questions, starting with Shelayne Fico’s Nature’s Rx kit. Closest overall wins, up to 9 bonus points. Open Wednesday, November 18 at 6:00 AM ET through Sunday, November 22 at 8:00 PM ET. You may edit until the deadline. Official answers post here when it scores Sunday at 8:00 PM ET.</p>' +
      '<aside class="weigh-honor" role="note">' +
      '<p class="weigh-honor__title">Answer it yourself</p>' +
      '<p>Guess from the photo, the questions, and what you already know. Shelayne’s kit page is there for a closer look. Google, image search, AI, and asking someone else to find the answer are off limits. A calculator is fine for arithmetic only. <a href="horsemanship-challenge-rules.html#wiww">Official Rules, section 4A</a>.</p>' +
      '</aside>' +
      '<form id="weigh-w12-form" class="weigh-form" novalidate>' +
      '<div class="weigh-form__list">' +
      itemRowsHtml() +
      '</div>' +
      answersPanelHtml() +
      '<p class="weigh-form__hint">Answer all five questions. Official answers post here Sunday at 8:00 PM ET when scores go up.</p>' +
      '<p id="weigh-w12-status" class="weigh-form__status" hidden></p>' +
      '<div class="thc-dialog__actions">' +
      '<button type="submit" class="btn-primary" data-weigh-w12-submit>Save my 5 guesses</button>' +
      '<button type="button" class="btn-ghost" data-weigh-w12-dismiss>Not now</button>' +
      '</div>' +
      '</form>' +
      '</div>' +
      '</div>';
    document.body.appendChild(dialog);
    form = dialog.querySelector('#weigh-w12-form');
    statusEl = dialog.querySelector('#weigh-w12-status');
    return dialog;
  }

  function setStatus(msg, isError, isSuccess) {
    if (!statusEl) return;
    statusEl.hidden = !msg;
    statusEl.textContent = msg || '';
    statusEl.classList.toggle('weigh-form__status--error', !!isError);
    statusEl.classList.toggle('weigh-form__status--success', !!isSuccess);
  }

  function fillForm(guesses) {
    if (!form || !guesses) return;
    ITEMS.forEach(function (item) {
      var n = storedNumber(item, guesses[item.id]);
      if (isNaN(n)) return;
      if (isChoice(item)) {
        form.querySelectorAll('[name="' + item.id + '"]').forEach(function (el) {
          el.checked = Math.abs(Number(el.value) - n) < 1e-9;
        });
        return;
      }
      var el = form.querySelector('[name="' + fieldName(item) + '"]');
      if (el) el.value = n;
    });
  }

  function setFormLocked(locked) {
    if (!form) return;
    form.querySelectorAll('input').forEach(function (el) {
      el.disabled = !!locked;
    });
    var submit = form.querySelector('[data-weigh-w12-submit]');
    if (submit) {
      submit.hidden = !!locked;
      submit.textContent = hasSubmitted ? 'Update my guesses' : 'Save my 5 guesses';
    }
    var dismissBtn = form.querySelector('[data-weigh-w12-dismiss]');
    if (dismissBtn) dismissBtn.textContent = locked ? 'Close' : 'Not now';
  }

  function updateCards() {
    document.querySelectorAll('[data-weigh-w12-card]').forEach(function (card) {
      if (windowNotOpenYet() || cardRetired()) {
        card.hidden = true;
        return;
      }
      card.hidden = false;
      var title = card.querySelector('[data-weigh-w12-title]');
      var note = card.querySelector('[data-weigh-w12-note]');
      var openBtn = card.querySelector('[data-weigh-w12-open]');
      var eyebrow = card.querySelector('.weigh-card__eyebrow');
      card.classList.toggle('weigh-card--recorded', hasSubmitted);
      var scoredNote = personalResultNote();
      if (eyebrow) {
        eyebrow.textContent = scoredNote ? 'Results in' : hasSubmitted ? 'Entry recorded' : 'Mid-week bonus';
      }
      if (title) title.textContent = 'What’s It Weigh Wednesday';
      if (hasSubmitted) {
        if (note) {
          note.textContent = scoredNote
            ? scoredNote + (answersRevealed() ? ' Official answers are in.' : '')
            : windowClosed()
              ? answersRevealed()
                ? 'Your guesses are in. Official answers are posted below.'
                : 'Your guesses are in. Official answers post Sunday at 8:00 PM ET.'
              : 'Your five guesses are saved. You may edit them until Sunday 8:00 PM ET.';
        }
        if (openBtn) {
          openBtn.hidden = false;
          openBtn.textContent = answersRevealed()
            ? 'View guesses & answers'
            : windowClosed()
              ? 'View your guesses'
              : 'Edit my guesses';
        }
      } else if (windowClosed()) {
        if (note) {
          note.textContent = answersRevealed()
            ? 'Submissions are closed. Official answers are posted.'
            : 'Submissions are closed. Official answers post Sunday at 8:00 PM ET.';
        }
        if (openBtn) {
          openBtn.hidden = !answersRevealed();
          openBtn.textContent = 'See the official answers';
        }
        setFormLocked(true);
      } else {
        if (note) {
          note.textContent =
            'Mid-week bonus · up to 9 points. Five care questions, starting with Shelayne Fico’s Nature’s Rx kit. Closest overall wins. Her kit page is there for a closer look. Answer it yourself.';
        }
        if (openBtn) {
          openBtn.hidden = false;
          openBtn.textContent = 'Enter my guesses';
        }
      }
    });
  }

  function openDialog() {
    if (!dialog || typeof dialog.showModal !== 'function') return;
    if (dialog.open) return;
    try {
      dialog.showModal();
    } catch (e) {}
  }
  function closeDialog() {
    if (dialog && dialog.open) dialog.close();
  }

  function persistDismiss() {
    markDismissedLocal();
    if (!db || !currentUser) return Promise.resolve();
    var ref = db.collection('challengeRegistrations').doc(currentUser.uid);
    var update = {};
    update[FIELD + '.contestId'] = CONTEST_ID;
    update[FIELD + '.dismissedAt'] = firebase.firestore.FieldValue.serverTimestamp();
    return ref.update(update).catch(function () {
      var nested = {};
      nested[FIELD] = {
        contestId: CONTEST_ID,
        dismissedAt: firebase.firestore.FieldValue.serverTimestamp(),
      };
      return ref.set(nested, { merge: true });
    });
  }

  function readGuessesFromForm() {
    var guesses = {};
    for (var i = 0; i < ITEMS.length; i++) {
      var item = ITEMS[i];
      if (isChoice(item)) {
        var selected = form.querySelector('[name="' + item.id + '"]:checked');
        var choice = selected ? Number(selected.value) : NaN;
        if (isNaN(choice) || !choiceLabel(item, choice)) return null;
        guesses[item.id] = payloadFor(item, choice);
        continue;
      }
      var el = form.querySelector('[name="' + fieldName(item) + '"]');
      var n = el ? Number(el.value) : NaN;
      var max = Number(item.max || 20000);
      if (isNaN(n) || n <= 0 || n > max) return null;
      if (item.step === '1' && Math.abs(n - Math.round(n)) > 1e-9) return null;
      guesses[item.id] = payloadFor(item, n);
    }
    return guesses;
  }

  function readPartialFromForm() {
    var partial = {};
    ITEMS.forEach(function (item) {
      if (isChoice(item)) {
        var selected = form.querySelector('[name="' + item.id + '"]:checked');
        if (!selected) return;
        partial[item.id] = payloadFor(item, Number(selected.value));
        return;
      }
      var el = form.querySelector('[name="' + fieldName(item) + '"]');
      var raw = el ? String(el.value).trim() : '';
      if (raw === '') return;
      partial[item.id] = payloadFor(item, Number(raw));
    });
    return partial;
  }

  function savePending() {
    try {
      var partial = readPartialFromForm();
      if (!Object.keys(partial).length) {
        sessionStorage.removeItem(PENDING_KEY);
        return;
      }
      sessionStorage.setItem(PENDING_KEY, JSON.stringify(partial));
    } catch (e) {}
  }
  function loadPending() {
    try {
      var raw = sessionStorage.getItem(PENDING_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }
  function clearPending() {
    try {
      sessionStorage.removeItem(PENDING_KEY);
    } catch (e) {}
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (windowClosed()) {
      setStatus('Submissions closed Sunday at 8:00 PM ET.', true);
      return;
    }
    var guesses = readGuessesFromForm();
    if (!guesses) {
      setStatus('Answer all five questions.', true);
      return;
    }
    if (!currentUser) {
      savePending();
      setStatus('Sign in with your Challenge account first — we saved your guesses.', true);
      window.setTimeout(function () {
        window.location.href = DOOR_SIGNIN;
      }, 1400);
      return;
    }
    setStatus('Saving your five guesses…');
    var payload = {};
    payload[FIELD] = {
      contestId: CONTEST_ID,
      challengeId: CHALLENGE_ID,
      guesses: guesses,
      submittedAt: firebase.firestore.FieldValue.serverTimestamp(),
      dismissedAt: firebase.firestore.FieldValue.serverTimestamp(),
    };
    db.collection('challengeRegistrations')
      .doc(currentUser.uid)
      .set(payload, { merge: true })
      .then(function () {
        hasSubmitted = true;
        myGuesses = guesses;
        markDismissedLocal();
        clearPending();
        setFormLocked(false);
        setStatus('Saved. You may edit until Sunday 8:00 PM ET.', false, true);
        updateCards();
        window.setTimeout(function () {
          closeDialog();
        }, 1600);
      })
      .catch(function (err) {
        console.error(err);
        setStatus('Could not save guesses. Stay signed in and try again.', true);
      });
  }

  function applyRegistration(data) {
    var guesses = guessesFromRegistration(data);
    var block = data && data[FIELD];
    hasSubmitted = isCompleteGuesses(guesses);
    myGuesses = guesses;
    myPlace = block && block.place ? Number(block.place) : 0;
    myAvgPct = block && block.avgPct != null ? Number(block.avgPct) : null;
    if (block && block.official) setOfficial(block.official);
    if (hasSubmitted) {
      clearPending();
      fillForm(guesses);
      setFormLocked(windowClosed());
      var scoredNote = personalResultNote();
      setStatus(
        scoredNote ||
          (answersRevealed()
            ? 'Your five guesses are locked in. Official answers are posted below.'
            : windowClosed()
              ? 'Your five guesses are locked in.'
              : 'Saved. You may edit until Sunday 8:00 PM ET.'),
        false,
        true
      );
      renderAnswers();
    } else if (block && block.dismissedAt) {
      markDismissedLocal();
    }
    updateCards();
  }

  function restorePendingIfAny() {
    if (windowClosed()) return;
    var pending = loadPending();
    if (!pending) return;
    fillForm(pending);
    setStatus('Welcome back — your guesses are still here. Review them and save.');
    openDialog();
  }

  function shouldAutoPopup() {
    if (!inWindow()) return false;
    if (hasSubmitted) return false;
    if (preview) return true;
    if (!currentUser) return false;
    if (wasDismissed()) return false;
    return true;
  }

  var autoPopupDone = false;
  function tryAutoPopup() {
    if (autoPopupDone) return;
    if (!shouldAutoPopup()) return;
    autoPopupDone = true;
    openDialog();
  }

  function wire() {
    if (!document.querySelector('[data-weigh-w12-card]')) return;
    ensureDialog();
    updateCards();

    dialog.querySelectorAll('[data-weigh-w12-dismiss]').forEach(function (el) {
      el.addEventListener('click', function () {
        persistDismiss();
        closeDialog();
      });
    });
    dialog.addEventListener('cancel', function () {
      persistDismiss();
    });
    if (form) form.addEventListener('submit', handleSubmit);
    document.querySelectorAll('[data-weigh-w12-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openDialog();
      });
    });

    if (ensureFirebase()) {
      auth.onAuthStateChanged(function (user) {
        currentUser = user;
        if (!user || !db) {
          hasSubmitted = false;
          myGuesses = null;
          myPlace = 0;
          myAvgPct = null;
          updateCards();
          renderAnswers();
          return;
        }
        loadContestReveal();
        var restored = false;
        db.collection('challengeRegistrations')
          .doc(user.uid)
          .onSnapshot(
            function (snap) {
              applyRegistration(snap.exists ? snap.data() || {} : null);
              if (!restored) {
                restored = true;
                restorePendingIfAny();
                tryAutoPopup();
              }
            },
            function () {
              applyRegistration(null);
              if (!restored) {
                restored = true;
                restorePendingIfAny();
                tryAutoPopup();
              }
            }
          );
      });
    } else {
      updateCards();
    }

    window.setTimeout(tryAutoPopup, SHOW_DELAY_MS);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wire);
  } else {
    wire();
  }
})();
