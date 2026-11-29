#!/usr/bin/env node
// Hindsight Casino regression checks: node casino/check.mjs
// Serves casino/ on a free port, loads it at phone size, plays each game once and checks the money math holds.
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const dir = path.dirname(fileURLToPath(import.meta.url));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".json": "application/json" };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]); const f = path.join(dir, u.endsWith("/") ? u + "index.html" : u);
  if (!f.startsWith(dir) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
});
await new Promise(ok => srv.listen(0, ok));
const url = `http://localhost:${srv.address().port}/`;
let pass = 0, fail = 0;
const ok = (n, c, extra = "") => { console.log((c ? "✅ " : "❌ ") + n + (c || !extra ? "" : "  → " + extra)); c ? pass++ : fail++; };
const browser = await chromium.launch();
for (const vp of [{ n: "phone", width: 390, height: 844, isMobile: true, hasTouch: true }, { n: "laptop", width: 1280, height: 800 }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(url, { waitUntil: "load" }); await p.waitForTimeout(1000);
  const t = `[${vp.n}]`;
  ok(`${t} loads with 14 games and no errors`, errs.length === 0 && await p.evaluate(() => window.HC && HC.GAMES.length === 14), errs[0]);
  ok(`${t} no horizontal overflow`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  ok(`${t} portrait sheet sliced into 18 cells`, await p.evaluate(async () => { for (let i = 0; i < 30 && !Portrait.ready; i++) await new Promise(r => setTimeout(r, 100)); return Portrait.ready && Portrait.cells.length === 18; }));
  // Hidden attribute must beat display:flex (the modal once covered the whole page while "hidden").
  ok(`${t} hidden modal does not intercept taps`, await p.evaluate(() => getComputedStyle(document.getElementById("modal")).display === "none"));
  // Money math: every game's settle keeps bank = start - stake + win, and a stake above the bank is refused.
  const math = await p.evaluate(async () => {
    const s = HC.S; s.bank = 1000; const before = s.bank;
    if (HC.stake(5000) !== false) return "overbet accepted";
    if (!HC.stake(100)) return "stake refused"; HC.settle(250, 100, "dice", "test");
    if (Math.abs(s.bank - (before - 100 + 250)) > 1e-6) return "bank " + s.bank;
    return "ok";
  });
  ok(`${t} stake/settle math`, math === "ok", math);
  // Going live shows the chat dock and chat reacts to a big bet.
  await p.click("#livebtn"); await p.waitForTimeout(600);
  const live = await p.evaluate(async () => { const n0 = document.querySelectorAll("#chat .m").length; HC.stake(400); HC.settle(0, 400, "dice", "test"); await new Promise(r => setTimeout(r, 2500)); return { dock: !document.getElementById("chatdock").hidden, grew: document.querySelectorAll("#chat .m").length > n0 }; });
  ok(`${t} going live opens chat and chat reacts to a loss`, live.dock && live.grew, JSON.stringify(live));
  // Every game renders without throwing.
  const broken = await p.evaluate(async () => { const bad = []; for (const g of HC.GAMES) { try { HC.go("game", g.id); await new Promise(r => setTimeout(r, 50)); if (!document.querySelector("#res")) bad.push(g.id); } catch (e) { bad.push(g.id + ":" + e.message); } } return bad; });
  ok(`${t} all 14 games render`, broken.length === 0 && errs.length === 0, broken.join(",") || errs[0]);
  // Sports: a fixture plays to a result for each kind.
  const sports = await p.evaluate(async () => { const out = []; for (const k of ["football", "mma", "race"]) { const ev = HC.mkEvent(k); const tk = document.createElement("div"); const w = await HC.playEvent(ev, tk); out.push(k + ":" + (Number.isInteger(w) && w >= 0 && w < ev.names.length && ev.done)); } return out; });
  ok(`${t} sports fixtures settle`, sports.every(x => x.endsWith("true")), sports.join(" "));
  // Property ladder: buying a home moves the character and net worth holds.
  const home = await p.evaluate(() => { HC.S.bank = 30000; HC.S.debt = 0; HC.go("me"); const b = [...document.querySelectorAll(".shop button")].find(x => x.textContent.includes("Woods Lodge")); b.click(); return { home: HC.S.home, bank: HC.S.bank }; });
  ok(`${t} buying the lodge`, home.home === 2 && home.bank === 10000, JSON.stringify(home));
  await ctx.close();
}
await browser.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
