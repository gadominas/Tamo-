// Dienynas+'s one-minute promo film (app-blueprints repo-site PROMO.md): Laura, from the site's story, has kids at
// school and five minutes here and there; she'd rather not tap through the dienynas screen by screen or read every
// message for a test date. The app's part is the real Dienynas.js in the Scriptable emulator with scenario.js's
// invented family and school, and the AI's answers scripted (the scenario's, plus today's messages summed up below).
//
//   node ../app-blueprints/repo-site/tools/promo.js .     → docs/media/promo.mp4, site/assets/media/promo.vtt, promo-poster.jpg
'use strict';
const fs = require('fs');
const path = require('path');

// When a word of a chapter's narration is spoken, in ms into the chapter (from the voice's own timing), so a step
// lands on its word; `frac` of the chapter when the voice hasn't run yet.
const TIMING = path.join(__dirname, 'raw', 'promo', 'timing.json');
function cue(h, id, w, frac) {
  try {
    const t = JSON.parse(fs.readFileSync(TIMING, 'utf8'));
    const b = t.beats.find((x) => x.id === id), hit = b && b.words.find((x) => x[0].toLowerCase().startsWith(w));
    if (hit) return Math.round((t.lead + hit[1]) * 1000);
  } catch (e) { /* no voice yet */ }
  return Math.round(h.hold * frac);
}
const top = (sel, text, off) => `(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => x.textContent.trim().startsWith(${JSON.stringify(text)})); return e ? e.getBoundingClientRect().top + scrollY - ${off} : 0; })()`;
const scrollToText = async (h, sel, text, off, ms) => h.scrollTo(await h.page.evaluate(top(sel, text, off)), ms);
const answered = (n) => `document.querySelectorAll('.bubble.assistant .badge-ai').length >= ${n} && !document.querySelector('.bubble .typing')`;

// Today's two messages (scenario.js › MSGS, 29 October), summed up in English
const SUMMARY = 'Two messages today:\n- **Asta Klasiokienė** (class teacher): 5A goes to the *Gamtos muziejus* (nature museum) on **Thu 12 Nov**, 9:00 to about 13:30; the ticket is 4 €. Return the signed consent form (attached) by **Fri 6 Nov**.\n- **The school office**: Friday\'s lessons are at the usual times, with a class hour after lesson 5.';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

module.exports = {
  voice: 'af_heart',
  say: [['Dienynas\\+', 'Dienynas-plus'], ['\\bTAMO\\b', 'Tahmo']],   // for the voice (Kokoro: di-NEE-nuz plus, TAH-mo); captions keep the real names
  tagline: ['Messages.', 'Homework.', 'Calm.'],
  shot: { id: 'promo' },
  settle: 4200,   // past the launch screen (2.9 s) and TAMO's first answers
  routes: [{ match: 'api.anthropic.com/v1/messages', respond: async (req) => {
    const j = req.json() || {}, msgs = j.messages || [], q = String((msgs[msgs.length - 1] || {}).content || '');
    if (!/today.s messages/i.test(q)) return null;   // anything else: the scenario's answers
    await sleep(700);
    return { json: { id: 'msg_demo', type: 'message', role: 'assistant', model: j.model, content: [{ type: 'text', text: SUMMARY }], usage: { input_tokens: 16100, output_tokens: 150 } } };
  } }],
  site: {
    headline: 'Laura catches up on the school week in a minute',
    lead: 'Five minutes, not an evening: the day, the homework and the messages on one calm page, then her questions answered in English.',
    label: 'Laura opens Dienynas+: today\'s lessons and tomorrow on one page, homework by due date, a week of messages, then Ask lists the coming tests and sums up today\'s messages in English',
    note: 'Dienynas+\'s real screens, recorded in the Scriptable emulator with an invented family and school and the AI\'s answers scripted. The voice is synthetic. Unofficial: not affiliated with TAMO, Anthropic or OpenAI.',
  },
  intro: { question: 'A school week to keep up with,<br>and five minutes to do it?', vo: 'A school week to keep up with, and five minutes to do it? Meet Dienynas+.', cue: 'Meet' },
  problem: {
    title: 'Meet Laura.', line: 'Kids at school, and five minutes here and there.',
    vo: 'Laura has kids at school, and five minutes here and there. Keeping up means tapping through the dienynas screen by screen, and reading every message for a test date. She\'d rather not.',
    props: [{ emoji: '🎒', label: 'Kids at school', cue: 'kids' }, { emoji: '⏱️', label: 'Five minutes', cue: 'five' }],
    chores: [{ icon: '👆', text: 'Tapping through the dienynas, screen by screen', cue: 'tapping' }, { icon: '✉️', text: 'Reading every message for a test date', cue: 'reading' }],
    strike: 'not',
  },
  chapters: [
    { id: 'today', kick: 'Today', title: 'One calm page.', line: 'The lesson on now, the rest of the day, and what to get ready for tomorrow.', min: 6,
      vo: 'She opens Dienynas+: the lesson on now, the rest of today, and what to get ready for tomorrow, on one page.',
      run: async (h) => {
        await h.at(cue(h, 'today', 'tomorrow', 0.62) - 500);
        await scrollToText(h, '.sec, h2, h3', 'Get ready for tomorrow', 150, 1500);
      } },
    { id: 'homework', kick: 'Homework', title: 'By due date.', line: 'Latest first, and what\'s due tomorrow, marked.', min: 6,
      vo: 'Homework comes sorted by due date, with what\'s due tomorrow marked.',
      run: async (h) => {
        await h.tap('nav [data-tab="2"]', 0);
        await h.at(cue(h, 'homework', 'tomorrow', 0.6) - 700);
        await scrollToText(h, '.sec, h2, h3', 'Due tomorrow', 150, 1500);
      } },
    { id: 'messages', kick: 'Messages', title: 'A week of messages.', line: 'One bar a day; the yellow part is unread.', min: 6,
      vo: 'Messages: the whole week in one chart. The yellow part is what she hasn\'t read yet.',
      run: async (h) => {
        await h.tap('nav [data-tab="3"]', 0);
      } },
    { id: 'tests', kick: '✦ Ask', title: 'Any tests coming?', line: 'She asks in English; Ask answers from what TAMO holds.', min: 7,
      vo: 'Then she just asks: any tests coming up? Ask answers from what TAMO holds, with the dates.',
      run: async (h) => {
        await h.tap('[data-tab="5"]', 0);
        await h.until(`!!document.querySelector('[data-ask="Any tests in the next two weeks?"]')`, 30000);
        await h.at(cue(h, 'tests', 'any', 0.25) - 300);
        await h.tap('[data-ask="Any tests in the next two weeks?"]', 0);
        await h.until(answered(1), 30000);
      } },
    { id: 'summary', kick: 'In English', title: 'Messages, in English.', line: 'The teachers write in Lithuanian; Ask sums up today\'s in English.', min: 7,
      vo: 'The teachers write in Lithuanian, so she asks for today\'s messages in English: a museum trip, and a form to sign by Friday next week.',
      run: async (h) => {
        // h.type's click on #q timed out ("element is not stable") in the take: focus it, type, and send with Return (as the app allows)
        await h.at(cue(h, 'summary', 'asks', 0.3) - 600);   // she types as the voice says she asks; the answer lands on "museum"
        await h.page.evaluate(() => document.querySelector('#q').focus());
        await h.page.keyboard.type('Summarise today\'s messages in English', { delay: 30 });
        await h.wait(300);
        await h.page.keyboard.press('Enter');
        await h.until(answered(2), 30000);
      } },
  ],
  outro: {
    vo: 'Dienynas+. Messages, homework, calm. Free and open source, for your iPhone.',
    facts: ['Free and open source · for iPhone and iPad, in the free Scriptable app', 'Needs a TAMO parent account · Ask uses your own Claude or OpenAI key'],
    url: 'gadominas.github.io/Tamo-',
    fine: 'An invented family and school, with the AI\'s answers scripted. Unofficial: not affiliated with TAMO, Anthropic or OpenAI.',
  },
};
