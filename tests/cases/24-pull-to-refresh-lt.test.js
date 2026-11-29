// Pull to refresh in Lithuanian (pull-to-refresh 1.1.0, o.text): the pill speaks the app's language
const H = require("../harness");
(async () => {
  const { E, p } = await H.run({ kc: H.signedIn(), settings: Object.assign(H.quiet(), { lang: "lt" }) });
  await E.settle();
  await E.until(() => E.$(".now") && !E.$("#splash:not(.gone)"), "the diary, after the launch screen");
  const touch = (kind, x, y) => { const w = E.getDom().window, ev = new w.Event("touch" + kind, { bubbles: true }); ev.touches = kind === "end" ? [] : [{ clientX: x, clientY: y }]; E.$("body").dispatchEvent(ev); };
  const label = () => (E.text("#ptr .ptrt") || "").trim();
  touch("start", 200, 120); touch("move", 200, 170);
  E.check(label() === "Patraukite, kad atnaujintumėte", "A a short way down: " + label());
  touch("move", 200, 280);
  E.check(label() === "Paleiskite, kad atnaujintumėte", "B past the threshold: " + label());
  touch("move", 200, 150); touch("end");   // pushed back up: no refresh
  E.check(!E.$("#ptr.busy"), "C pushed back up: nothing happens");
  E.finish(); await p;
  console.log("errors:", E.errors.length ? E.errors.join(" ; ") : "none", "| JS errors:", E.log.jsErrors || "none");
  process.exit(0);
})().catch((e) => { console.log("CRASH", e.stack); process.exit(1); });
