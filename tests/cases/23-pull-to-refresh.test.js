// Pull to refresh (app-blueprints · pull-to-refresh 1.0.0): pull the diary down from the top, Release to refresh, and
// Dienynas+ reloads from TAMO and rebuilds the page (which takes the pill with it). A short pull and a sideways swipe do nothing.
const H = require("../harness");
(async () => {
  const kc = H.signedIn();
  const { E, p } = await H.run({ kc, settings: H.quiet() });
  await E.settle();
  await E.until(() => E.$(".now") && !E.$("#splash:not(.gone)"), "the diary, after the launch screen");
  const touch = (kind, x, y) => {
    const w = E.getDom().window, ev = new w.Event("touch" + kind, { bubbles: true, cancelable: true });
    ev.touches = kind === "end" ? [] : [{ clientX: x, clientY: y }]; E.$("body").dispatchEvent(ev);
  };
  const label = () => (E.text("#ptr .ptrt") || "").trim(), shown = () => !!E.$("#ptr") && +(E.$("#ptr").style.opacity || 0) > 0;
  E.check(E.$("#ptr") && !shown(), "A the pill is there, hidden");
  touch("start", 200, 120); touch("move", 200, 170);
  E.check(label() === "Pull to refresh" && shown(), "B a short way down: Pull to refresh");
  touch("move", 200, 280);
  E.check(label() === "Release to refresh" && E.$("#ptr").classList.contains("ready"), "C past the threshold: Release to refresh");
  const pages = E.log.pages.length;
  touch("end");
  E.check(label() === "Refreshing…", "D released: Refreshing…");
  await E.until(() => E.log.pages.length > pages && E.$(".now"), "the diary reloaded from TAMO");
  await E.settle();
  console.log("E reloaded:", E.log.pages.slice(pages).join(", "), "| pill:", E.$("#ptr.busy") ? "still busy" : "gone");
  E.check(!E.$("#ptr.busy") && !shown(), "E the page was rebuilt with the new data, without the pill");
  touch("start", 200, 120); touch("move", 200, 180); touch("end");
  E.check(!E.$("#ptr.busy") && !shown(), "F a short pull does nothing");
  touch("start", 100, 120); touch("move", 260, 190);
  E.check(!shown(), "G a sideways swipe: no pill"); touch("end");
  E.check(E.$("#refresh"), "H the visible refresh button is still there");
  E.finish(); await p;
  console.log("errors:", E.errors.length ? E.errors.join(" ; ") : "none", "| JS errors:", E.log.jsErrors || "none");
  process.exit(0);
})().catch((e) => { console.log("CRASH", e.stack); process.exit(1); });
