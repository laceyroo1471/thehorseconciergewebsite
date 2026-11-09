'use strict';

/**
 * Store official Week 12 What's It Weigh Wednesday values (answer key only).
 * The public form never shows these until Sunday scoring.
 * Places 1–9 award 9 down to 1 bonus points. The scale photo stays off the page.
 *
 *   node scripts/set-weigh-w12-actuals.js
 *   node scripts/set-weigh-w12-actuals.js --show
 */

const path = require('path');
const adminBoot = require('./weigh-wednesday-admin');

const CONTEST_ID = 'weigh-wednesday-w12';

const ACTUALS = {
  kitWeight: {
    choice: 3,
    display:
      '1 lb 12.9 oz. That’s what the scale showed at Shelayne’s actual weigh-in.',
  },
  frontLegs: {
    choice: 3,
    display:
      'About 60%. A horse typically carries more weight on its front legs than on its hind legs.',
    sourceLabel: 'UC Davis School of Veterinary Medicine',
    sourceUrl: 'https://www.vetmed.ucdavis.edu/node/14451',
  },
  haySample: {
    choice: 2,
    display:
      'Sample multiple bales and keep the cuttings separate. A pound from one bale can meet the lab’s weight requirement without representing the whole cutting.',
    sourceLabel: 'Equine Balanced Support: How to Collect a Proper Hay Sample',
    sourceUrl:
      'https://equinebalancedsupport.com/blogs/horse-feeding-questions/how-to-read-and-interpret-a-forage-analysis-for-your-horse',
  },
  dryMatter: {
    choice: 4,
    display:
      '9 lb. Multiply the as-fed weight by the dry matter fraction: 10 × 0.90 = 9 lb. The remaining pound is water.',
    sourceLabel: 'Equine Balanced Support: Dry Matter vs As-Fed',
    sourceUrl:
      'https://equinebalancedsupport.com/blogs/horse-feeding-questions/how-to-read-and-interpret-a-forage-analysis-for-your-horse',
  },
  sweatLoss: {
    choice: 1,
    display:
      '0.2% to 3%. This is an estimated range for light to moderate work. It helps explain why a change in weight after exercise can reflect fluid loss.',
    sourceLabel: 'University of Georgia Equine Program',
    sourceUrl: 'https://equine.caes.uga.edu/2025/08/managing-horses-in-hot-weather/',
  },
};

const LABELS = {
  kitWeight: 'The mystery weigh-in',
  frontLegs: 'Where does your horse carry its weight?',
  haySample: 'What does a one-pound hay sample represent?',
  dryMatter: 'What’s left without the water?',
  sweatLoss: 'How much weight can a horse sweat out?',
};

function loadContestModule() {
  return require(path.join(__dirname, '../firebase/functions/challenge-weigh-wednesday'));
}

function describe(actuals) {
  Object.keys(LABELS).forEach(function (key) {
    var row = actuals && actuals[key];
    var text = '— not set —';
    if (row && row.display) text = row.display;
    console.log('  ' + LABELS[key]);
    console.log('    ' + text);
  });
}

async function main() {
  var show = process.argv.indexOf('--show') !== -1;
  var contest = loadContestModule();

  adminBoot.initAdmin();
  var admin = adminBoot.loadAdmin();
  var db = admin.firestore();

  if (show) {
    var snap = await db.collection('challengeContests').doc(CONTEST_ID).get();
    var data = snap.exists ? snap.data() || {} : {};
    console.log('\nStored answers for ' + CONTEST_ID + ':\n');
    describe(data.actuals);
    console.log('\nScored: ' + (data.scoredAt ? 'yes' : 'not yet'));
    return;
  }

  console.log('\nSaving official Week 12 Weigh Wednesday values:\n');
  describe(ACTUALS);

  var result = await contest.setContestActuals(CONTEST_ID, ACTUALS);
  if (!result.saved) {
    console.error('\nNot saved: ' + result.reason);
    process.exit(1);
  }

  console.log('\nSaved. Places 1–9 award 9 down to 1 bonus points when Sunday scoring runs.');
  console.log('Scoring runs automatically Sunday, November 22 at 8:00 p.m. Eastern.');
  console.log('To score early: node scripts/score-weigh-wednesday.js --contest weigh-wednesday-w12 --force');
}

main().catch(function (err) {
  console.error(err);
  process.exit(1);
});
