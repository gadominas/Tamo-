// Dienynas+'s intro video (repo-site › VIDEO.md › 1b): the real script in the Scriptable emulator with the scenario's
// invented family and school. Today at a glance, homework by due date, the week's messages, then Ask about the coming
// tests. The AI's answer comes from docs/site/scenario.js, so every recording is the same.
'use strict';
module.exports = {
  emulator: true,
  caption: "Today at a glance, homework, messages, then a question about the coming tests, sped up.",
  shot: { id: 'video' },
  settle: 3600,
  run: async (h) => {
    await h.wait(2600);
    await h.scrollTo(360, 2200); await h.wait(1800);
    await h.scrollTo(0, 1200);
    await h.tap('[data-tab="2"]', 3400);
    await h.tap('[data-tab="3"]', 3400);
    await h.tap('[data-tab="5"]', 2400);
    await h.tap('text=Any tests in the next two weeks?', 0); await h.wait(5200);
    await h.scrollTo(300, 2000); await h.wait(2600);
  },
};
