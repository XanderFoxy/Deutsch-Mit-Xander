#!/usr/bin/env node
/* =====================================================================
   SONDE 889 — ABSCHLUSS-NACHBESSERUNG 1 (gegnerische Gesamtprüfung)
   ---------------------------------------------------------------------
   XANDER (Funk 255): „die schnelle Performance und die Verbindung zu den
   anderen haben oberste Priorität“.

   1. EINE GESCHEITERTE WORTSCHATZ-DATEI FROR DEN TAB EIN (888 genauso).
      Scheiterte auch nur eine Datei (offline ohne Speicher, abgerissene
      Verbindung, 404), blieb alleThemenDa() für immer falsch, das
      Versprechen der Runde war erfüllt – und jede Ansicht, die nach dem
      Laden noch einmal zeichnet, zeichnete, wollte wieder nachzeichnen …
      ohne Ende in Mikroaufgaben (Wörterbuch, Vokabelliste, Kompass mit
      Lese-Betonung, die Lernen-Spiele mit dem ganzen Wortschatz). Kein
      Bild, keine Eingabe, auch der Live-Chat im selben Tab stand.
      Jetzt: data-vocab.js meldet „Runde beendet“ (ladenFertig), app.js
      zeichnet danach nicht mehr nach (wortschatzVergeblich); eine
      gescheiterte Datei wird beim nächsten Bedarf noch einmal versucht
      (nachholen: höchstens einmal je Pause, 30 s und dann doppelt so lang,
      nicht offline, nicht im Raum, nur die gescheiterten Dateien).
   2. Unter dem Helfer geht eine Datei, die in seinem Speicher liegt, mit
      IHRER Antwort hinaus (vorher erst, wenn alle 26 da waren).
   3. Der verdeckt vorgezeichnete Kompass (nach der Anmeldung) ruft kein
      wortschatzEilig() mehr – die Reihe nach dem Lernen-Tipp bleibt.

   A  nachgebauter Browser (Node, Uhr, Skript-Tags):
      A1 Helfer, alles im Speicher, eine Speicher-Antwort langsam (300 ms),
         die ersten vier Skripte langsam: nach 50 ms laufen 25 Themen
      A2 zeit.js scheitert, kunst.js lädt ohne Inhalt: Runde beendet,
         nachholen() erst nach 30 s, dann genau zeit.js; nach dem zweiten
         Fehlschlag erst nach 60 s; offline nie; kunst.js nie (kein Fehler
         beim Laden); kommt zeit.js, ist nichts mehr nachzuholen
   GA Gegenprobe A: data-vocab.js aus VOR (ea597de1): A1, A2 rot
   F  die echte Seite (Chromium, ohne Helfer, Gast; der Prüfserver liefert
      einzelne vokabeln/*.js als 404): nach dem Ende der Runde – antwortet
      die Seite (3 Proben, jede unter 100 ms)? wie oft wird
      VocabData.ladeWoerter gerufen? kommt eine neue Wortschatz-Anfrage?
      F0 Kontrolle, nichts fehlt → Wörterbuch
      F1 zeit.js 404 → Wörterbuch · F2 alle 26 fehlen → Wörterbuch
      F3 zeit.js 404 → Vokabelliste nach einer Suche
      F4 zeit.js 404, Lese-Betonung an → Wissen/Kompass
      F5 zeit.js 404 → Lernen-Spiel „Die Wortkette“ (Hinweis bleibt stehen)
      F6 zeit.js 404 → Wörterbuch und 10× tippen: keine Anfrage-Flut
      F7 zeit.js wieder da, Uhr +31 s → Wörterbuch holt genau zeit.js nach
      F8 zeit.js bleibt 404: ein Versuch nach 31 s (Wörterbuch geöffnet),
         keiner beim erneuten Öffnen und bei 62 s, der nächste nach 92 s
         (Pause 60 s) – das Suchfeld zeichnet nur die Liste, fragt nie
      F9 offline (Uhr +31 s): kein Versuch; wieder online: einer
      F10 im Raum (LiveChat „drin“, Uhr +31 s): kein Versuch; danach einer
   V  Kompass-Vorzeichner (Chromium, Lese-Betonung an, je Wortschatz-Datei
      WS_MS beim Server, „Lernen“ – die Reihe läuft):
      V0 Gast: die Reihe bleibt (höchstens 4 zugleich)
      V1 Konto (Attrappe werkzeug/mess-konto.js, alle Antworten der
         Datenbank zurückgehalten, bis die Reihe nach „Lernen“ läuft): die
         Anmeldung zeichnet den Kompass verdeckt neu – die Reihe bleibt
         trotzdem (höchstens 4, nicht alle 26 angefordert)
   GEGENPROBE F/V: WURZEL=<Baum> (888: /tmp/claude-0/v888, ea597de1:
      ein Baum mit diesem Stand): F1–F6 hängen, F7/F8 und die zweite Hälfte
      von F9/F10 rot (kein neuer Versuch); V1 rot auf ea597de1.
   Das echte Supabase wird NIE angesprochen (alles außer 127.0.0.1 wird
   abgebrochen, die Attrappe beantwortet die Sonde selbst).
   Aufruf:  node werkzeug/pruefe-889-abschluss.js   (NUR=AGFV, FAELLE=F1,F7…,
            VOR=ea597de1, WS_MS=2500, WURZEL=<Baum> für F/V)
            Chromium nur in F und V – Läufer mit flock.
   ===================================================================== */
const fs = require("fs"), path = require("path"), vm = require("vm"), http = require("http"), os = require("os");
const { execFileSync } = require("child_process");
const HIER = path.resolve(path.join(__dirname, ".."));
const WURZEL = path.resolve(process.env.WURZEL || HIER);
const VOR = process.env.VOR || "ea597de1";
const NUR = process.env.NUR || "AGFV";
const FAELLE = process.env.FAELLE ? new Set(process.env.FAELLE.split(",")) : null;
const WS_MS = Number(process.env.WS_MS) || 2500;
const MK = require("./mess-konto.js");
let fehler = 0;
const sage = (gut, was, dazu) => { if (!gut) fehler++; console.log((gut ? "  ok   " : "  FEHL ") + was + (dazu ? "   " + dazu : "")); };
const ausGit = (ref, f) => { try { return execFileSync("git", ["-C", HIER, "show", ref + ":" + f], { encoding: "utf8", maxBuffer: 1 << 28 }); } catch (e) { return null; } };
const fall = (n) => !FAELLE || FAELLE.has(n);

/* ---------- A: nachgebauter Browser ---------- */
function kasten(code, o) {
  o = o || {};
  const uhr = { t: 0, timer: [], id: 1 };
  const log = { start: [] };
  const themen = JSON.parse(/const VOKABEL_THEMEN = (\[\[[^\n]*\]\]);/.exec(code)[1]);
  const nameVon = {}; themen.forEach(([n, d]) => { nameVon[d] = n; });
  const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} }, Promise, URL });
  ctx.setTimeout = (f, ms) => { const id = uhr.id++; uhr.timer.push({ id, f, wann: uhr.t + Math.max(0, ms || 0) }); return id; };
  ctx.clearTimeout = (id) => { uhr.timer = uhr.timer.filter((x) => x.id !== id); };
  ctx.performance = { getEntriesByType: () => [], now: () => uhr.t };
  ctx.Date = class extends Date { static now() { return 1.8e12 + uhr.t; } };
  const nav = { serviceWorker: { controller: o.helfer ? {} : null }, onLine: true };
  ctx.navigator = nav;
  const fehlt = o.fehlt || new Set(), kaputt = o.kaputt || new Set();
  if (o.helfer) ctx.caches = { match(url) {
    const d = (/vokabeln\/([a-z0-9-]+)\.js/.exec(String(url)) || [])[1];
    return new Promise((ok) => ctx.setTimeout(() => ok(d ? { status: 200 } : undefined), o.speicherMs ? o.speicherMs(d) : 3));
  } };
  ctx.document = { hidden: false, baseURI: "https://x.test/", addEventListener() {}, createElement() { return {}; },
    head: { appendChild(s) {
      const datei = /vokabeln\/([a-z0-9-]+)\.js/.exec(String(s.src))[1];
      log.start.push({ datei, t: uhr.t });
      ctx.setTimeout(() => {
        if (fehlt.has(datei)) { s.onerror && s.onerror(); return; }
        if (!kaputt.has(datei)) { ctx.DMA_VOKABELN = ctx.DMA_VOKABELN || {}; ctx.DMA_VOKABELN[nameVon[datei]] = [{ word: "W-" + datei, de: "x", theme: nameVon[datei], level: "A1" }]; }
        s.onload && s.onload();
      }, o.ladeMs ? o.ladeMs(datei) : 5);
    } } };
  ctx.window = ctx;
  vm.runInContext(code + "\n;globalThis.VocabData = VocabData;", ctx, { filename: "data-vocab.js" });
  const leeren = () => new Promise((r) => setImmediate(r));
  const vor = async (ms) => {
    const ziel = uhr.t + ms;
    for (;;) {
      await leeren(); await leeren();
      uhr.timer.sort((a, b) => a.wann - b.wann || a.id - b.id);
      const n = uhr.timer[0];
      if (!n || n.wann > ziel) break;
      uhr.timer.shift(); uhr.t = n.wann;
      try { n.f(); } catch (e) {}
    }
    uhr.t = ziel; await leeren(); await leeren();
  };
  return { log, uhr, vor, V: ctx.VocabData, nav, fehlt };
}
async function aPruefen(code) {
  const r = {};
  { const erste = new Set(["alltag", "bildung", "denken", "essen"]);
    const k = kasten(code, { helfer: true, speicherMs: (d) => (d === "zeit" ? 300 : 3), ladeMs: (d) => (erste.has(d) ? 1000 : 5) });
    k.V.ladeWoerter();
    await k.vor(50); const nach50 = k.log.start.length;
    await k.vor(2000);
    r.A1 = { nach50, ende: k.log.start.length, da: k.V.alleThemenDa() }; }
  { const k = kasten(code, { fehlt: new Set(["zeit"]), kaputt: new Set(["kunst"]) });
    const V = k.V, a = {};
    if (typeof V.ladenFertig !== "function" || typeof V.nachholen !== "function") { r.A2 = { ohne: true }; return r; }
    a.vorher = V.ladenFertig();
    V.ladeWoerter(); await k.vor(200);
    a.n1 = k.log.start.length; a.fertig1 = V.ladenFertig(); a.da1 = V.alleThemenDa();
    a.sofort = V.nachholen();
    await k.vor(29000); a.bei29 = V.nachholen();
    await k.vor(1200); a.bei30 = V.nachholen(); a.fertigWaehrend = V.ladenFertig();
    await k.vor(200); a.n2 = k.log.start.length; a.neu2 = k.log.start.slice(a.n1).map((x) => x.datei); a.fertig2 = V.ladenFertig();
    await k.vor(31000); a.bei31nachZweitem = V.nachholen();
    await k.vor(30000); a.bei61nachZweitem = V.nachholen();
    await k.vor(200); a.n3 = k.log.start.length;
    await k.vor(200000); k.nav.onLine = false; a.offline = V.nachholen();
    k.nav.onLine = true; k.fehlt.delete("zeit"); a.online = V.nachholen();
    let erfuellt = false; V.ladeWoerter().then(() => { erfuellt = true; });
    await k.vor(200); a.n4 = k.log.start.length; a.neu4 = k.log.start.slice(a.n3).map((x) => x.datei); a.erfuellt = erfuellt;
    a.zeitDa = V.WORDS.some((w) => w.word === "W-zeit"); a.kunstDa = V.WORDS.some((w) => w.word === "W-kunst");
    await k.vor(700000); a.danach = V.nachholen(); a.fertigEnde = V.ladenFertig(); a.n5 = k.log.start.length;
    r.A2 = a; }
  return r;
}
const aUrteil = (r) => {
  const a = r.A2 || {};
  return {
    A1: r.A1.nach50 >= 25 && r.A1.ende === 26 && r.A1.da,
    A2: !a.ohne && a.vorher === false && a.n1 === 26 && a.fertig1 === true && a.da1 === false && a.sofort === false && a.bei29 === false
      && a.bei30 === true && a.fertigWaehrend === false && a.n2 === 27 && a.neu2.join() === "zeit" && a.fertig2 === true
      && a.bei31nachZweitem === false && a.bei61nachZweitem === true && a.n3 === 28 && a.offline === false && a.online === true
      && a.n4 === 29 && a.neu4.join() === "zeit" && a.erfuellt && a.zeitDa && !a.kunstDa && a.danach === false && a.fertigEnde === true && a.n5 === 29,
  };
};

/* ---------- F/V: Prüfserver und Chromium ---------- */
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png",
  ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webp": "image/webp", ".webmanifest": "application/manifest+json", ".mp3": "audio/mpeg", ".woff2": "font/woff2", ".gif": "image/gif" };
function supaPfad() {
  const kand = [process.env.SUPABASE_UMD, "/tmp/claude-0/an1/dma-mess-supabase-js-2.119.0.umd.js", "/tmp/claude-0/r2/tmp/dma-mess-supabase-js-2.119.0.umd.js",
    "/tmp/claude-0/runde/tmp/dma-mess-supabase-js-2.119.0.umd.js"].filter(Boolean);
  return kand.find((p) => fs.existsSync(p)) || null;
}
async function prüfserver() {
  const S = { fehlt: new Set(), alle: false, wsMs: 0, vokN: 0, nach: {}, offen: 0, max: 0, konto: false, dbHalten: false, dbWarte: [] };
  const srv = http.createServer((q, a) => {
    let p = decodeURIComponent(q.url.split("?")[0]); if (p === "/") p = "/index.html";
    const vok = /^\/vokabeln\/([a-z0-9-]+)\.js$/.exec(p);
    if (vok) {
      S.vokN++; S.nach[vok[1]] = (S.nach[vok[1]] || 0) + 1;
      if (S.alle || S.fehlt.has(vok[1])) { a.writeHead(404, { "Cache-Control": "no-store" }); return a.end(); }
    }
    const f = path.join(WURZEL, p);
    if (!f.startsWith(WURZEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { a.writeHead(404, { "Cache-Control": "no-store" }); return a.end(); }
    let inhalt = fs.readFileSync(f);
    if (S.konto) inhalt = MK.datei(p, inhalt);
    const senden = () => { a.writeHead(200, { "Content-Type": TYP[path.extname(f).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" }); a.end(inhalt); };
    if (vok && S.wsMs) {
      S.offen++; S.max = Math.max(S.max, S.offen);
      let zu = false; const weg = () => { if (!zu) { zu = true; S.offen--; } };
      a.on("finish", weg); a.on("close", weg);
      setTimeout(senden, S.wsMs);
    } else senden();
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  S.basis = "http://127.0.0.1:" + srv.address().port;
  S.zu = () => new Promise((r) => { srv.closeAllConnections && srv.closeAllConnections(); srv.close(r); });
  S.dbFrei = () => { S.dbHalten = false; const w = S.dbWarte.splice(0); w.forEach((f) => f()); };
  return S;
}
/* in der Seite, vor jedem Skript: Zähler für eingefügte Wortschatz-Skripte, verstellbare Uhr (Date.now + __versatz) */
function seitenMesser() {
  try { localStorage.setItem("dma_tour_seen", "1"); localStorage.setItem("dma_tutor", "aus"); } catch (e) {}
  window.__versatz = 0;
  const echt = Date.now.bind(Date);
  Date.now = () => echt() + window.__versatz;
  const V = window.__vok = { ein: [], offen: 0, max: 0 };
  const laeuft = new WeakSet();
  const f = (e) => { const n = e.target; if (!laeuft.has(n)) return; laeuft.delete(n); V.offen--; };
  document.addEventListener("load", f, true); document.addEventListener("error", f, true);
  new MutationObserver((ms) => {
    for (const m of ms) for (const n of m.addedNodes) {
      if (n.tagName !== "SCRIPT" || !/\/vokabeln\/[a-z0-9-]+\.js/.test(n.src || "")) continue;
      V.ein.push((/vokabeln\/([a-z0-9-]+)\.js/.exec(n.src) || [])[1]);
      V.offen++; V.max = Math.max(V.max, V.offen); laeuft.add(n);
    }
  }).observe(document, { childList: true, subtree: true });
}
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const mitFrist = (p, ms, sonst) => Promise.race([p, warte(ms).then(() => sonst)]);
/* pg.evaluate mit Frist: hängt die Seite (Kreislauf in Mikroaufgaben), kommt nie eine Antwort */
const ev = (pg, f, arg, ms) => mitFrist(pg.evaluate(f, arg).catch(() => undefined), ms || 5000, undefined);
/* antwortet die Seite? drei Proben (Rundreise Playwright ↔ Seite), je höchstens 3 s. Eine Seite, die gerade zeichnet,
   darf einmal über 100 ms liegen: bis zu drei Durchgänge, gut ist einer mit allen drei Proben unter 100 ms. Eine Seite
   im Kreislauf antwortet gar nicht (oder erst, wenn die Sonde ladeWoerter nach 2000 Aufrufen anhält – dann zählt die
   Flut). */
async function antwort(pg) {
  let letzte = null;
  for (let d = 0; d < 3; d++) {
    const proben = [];
    for (let i = 0; i < 3; i++) {
      const t0 = Date.now();
      const ok = await mitFrist(pg.evaluate(() => true).then(() => true, () => false), 3000, null);
      if (ok !== true) return { haengt: true, proben };
      proben.push(Date.now() - t0);
      await warte(200);
    }
    letzte = { haengt: false, proben, max: Math.max(...proben), durchgang: d + 1 };
    if (letzte.max < 100) return letzte;
  }
  return letzte;
}
const stand = (pg, ms) => mitFrist(pg.evaluate(() => ({ lw: window.__lw, ein: window.__vok.ein.length, neu: window.__vok.ein.slice(window.__einVor || 0),
  da: VocabData.alleThemenDa(), worte: VocabData.WORDS.length, karten: document.querySelectorAll("#dictionaryArea .vocab-card").length,
  kette: (document.getElementById("wortketteArea") || {}).textContent || "" })).catch((e) => ({ fehler: String(e.message || e).slice(0, 80) })), ms, { haengt: true });
async function teilF(chromium) {
  console.log("\nF  EINE WORTSCHATZ-DATEI SCHEITERT (Chromium ohne Helfer, Gast)   " + WURZEL + "\n");
  const srv = await prüfserver();
  const basisTmp = process.env.TMPDIR || os.tmpdir();
  /* jeder Fall mit eigenem Browser: hängt die Seite, wird er hart beendet (pkill über seinen eigenen Zwischenordner) */
  const lauf = async (name, o, tun, urteil) => {
    if (!fall(name)) return;
    srv.fehlt = new Set(o.fehlt || []); srv.alle = Boolean(o.alle);
    const tmp = fs.mkdtempSync(path.join(basisTmp, "f-"));
    process.env.TMPDIR = tmp;
    const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-proxy-server"] });
    let zeile = "", gut = false;
    try {
      const c = await br.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
      await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
      await c.addInitScript(seitenMesser);
      if (o.lese) await c.addInitScript(() => { try { localStorage.setItem("dma_lese_betonung", "1"); } catch (e) {} });
      const pg = await c.newPage(); const pe = [];
      pg.on("pageerror", (e) => pe.push(String(e.message || e).slice(0, 120)));
      await pg.goto(srv.basis + "/index.html", { waitUntil: "load", timeout: 60000 });
      await pg.waitForFunction(() => typeof ExerciseData !== "undefined" && window.LiveChat && window.DMA_TAFEL_STAND && document.readyState !== "loading"
        && document.querySelector('.tape-tab[data-target="view-learn"]'), null, { timeout: 60000 });
      await pg.click('.tape-tab[data-target="view-learn"]');
      const ende = await mitFrist(pg.evaluate(() => new Promise((ok) => { const t = setTimeout(() => ok("zeit"), 30000);
        const w = () => { if (VocabData.ladenLaeuft()) VocabData.ladeWoerter().then((v) => { clearTimeout(t); setTimeout(() => ok(String(v)), 100); }); else setTimeout(w, 100); }; w(); })).catch(() => "fehler"), 35000, "hängt");
      /* ab jetzt zählen: Aufrufe von VocabData.ladeWoerter (bei 2000 angehalten, damit eine hängende Seite die Zahl noch nennt) */
      await ev(pg, () => { const o = VocabData.ladeWoerter; window.__lw = 0; window.__einVor = window.__vok.ein.length;
        VocabData.ladeWoerter = function () { window.__lw++; if (window.__lw > 2000) return new Promise(() => {}); return o.apply(this, arguments); }; });
      const vor = await stand(pg, 3000);
      const srvVor = Object.assign({}, srv.nach), nVor = srv.vokN;
      const r = { ende, vor, pe };
      if (ende === "hängt") r.a = { haengt: true, proben: [] };
      else await tun(pg, c, r, srv);
      r.a = r.a || await antwort(pg);
      r.nach = await stand(pg, r.a.haengt ? 15000 : 3000);
      r.neuAnfragen = srv.vokN - nVor;
      r.neuZeit = (srv.nach.zeit || 0) - (srvVor.zeit || 0);
      gut = urteil(r);
      zeile = "Antwort " + (r.a.haengt ? "HÄNGT (3 s ohne Antwort)" : r.a.proben.join("/") + " ms" + (r.a.durchgang > 1 ? " (Durchgang " + r.a.durchgang + ")" : "")) + ", ladeWoerter-Aufrufe " + (r.nach.lw != null ? r.nach.lw : "?")
        + ", neue Wortschatz-Anfragen " + r.neuAnfragen + (r.extra ? ", " + r.extra : "") + ", Wörter " + (r.vor.worte != null ? r.vor.worte : "?") + " → " + (r.nach.worte != null ? r.nach.worte : "?")
        + (r.ende !== "true" && r.ende !== "false" ? ", Runde: " + r.ende : "") + (pe.length ? ", Fehler: " + pe.slice(0, 2).join(" | ") : "");
      await mitFrist(c.close().catch(() => {}), 8000, null);
    } catch (e) { zeile = "lief nicht durch: " + String(e.message || e).slice(0, 160); gut = false; }
    finally {
      const zu = await mitFrist(br.close().then(() => true, () => false), 8000, false);
      if (!zu) { try { execFileSync("pkill", ["-9", "-f", tmp]); } catch (e) { /* schon weg */ } }
      process.env.TMPDIR = basisTmp;
      try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
    }
    sage(gut, name + " " + o.titel, zeile);
  };
  const tippe = async (pg, sel, n, text) => {
    await mitFrist(pg.evaluate(([sel, n, text]) => new Promise((ok) => { let i = 0; const eins = () => {
      const f = document.querySelector(sel); if (!f || i >= n) return ok(i);
      f.value = text.slice(0, (i % text.length) + 1); f.dispatchEvent(new Event("input", { bubbles: true })); i++; setTimeout(eins, 60); }; eins(); }), [sel, n, text]).catch(() => -1), 8000, -1);
  };
  /* „Wörterbuch“ antippen (renderDictionary → wortschatzNachziehen); das Tippen ins Suchfeld zeichnet nur die Liste neu */
  const woerterbuch = async (pg, ms) => { await ev(pg, () => { setTimeout(() => document.querySelector('#learnSubnav [data-sub="sub-dictionary"]').click(), 0); }); await warte(ms || 1500); };
  const flott = (r) => !r.a.haengt && r.a.max < 100;
  const ruhig = (r) => r.nach.lw != null && r.nach.lw <= 2;
  try {
    await lauf("F0", { titel: "Kontrolle, nichts fehlt → Wörterbuch: antwortet, Wörterbuch gefüllt" }, woerterbuch,
      (r) => flott(r) && r.nach.da && r.nach.karten > 0 && r.neuAnfragen === 0 && !r.pe.length);
    await lauf("F1", { titel: "zeit.js 404 → Wörterbuch: antwortet (je Probe < 100 ms), keine Aufruf-Flut, keine neue Anfrage", fehlt: ["zeit"] }, woerterbuch,
      (r) => flott(r) && ruhig(r) && r.nach.da === false && r.nach.karten > 0 && r.neuAnfragen === 0 && !r.pe.length);
    await lauf("F2", { titel: "alle 26 fehlen → Wörterbuch: antwortet, keine Aufruf-Flut, keine neue Anfrage", alle: true }, woerterbuch,
      (r) => flott(r) && ruhig(r) && r.neuAnfragen === 0 && !r.pe.length);
    await lauf("F3", { titel: "zeit.js 404 → Vokabelliste nach einer Suche: antwortet, keine Aufruf-Flut", fehlt: ["zeit"] }, async (pg) => {
      await tippe(pg, "#vocabSearch", 3, "Hau"); await warte(1500);
    }, (r) => flott(r) && ruhig(r) && r.neuAnfragen === 0 && !r.pe.length);
    await lauf("F4", { titel: "zeit.js 404, Lese-Betonung an → Wissen/Kompass: antwortet, keine Aufruf-Flut", fehlt: ["zeit"], lese: true }, async (pg, c, r) => {
      await ev(pg, () => { setTimeout(() => document.querySelector('.tape-tab[data-target="view-knowledge"]').click(), 0); });
      await warte(2500);
      r.a = await antwort(pg);
      r.kompass = await mitFrist(pg.evaluate(() => { const a = document.getElementById("kompassArea"); return Boolean(a && a.offsetParent !== null && a.textContent.length > 50); }).catch(() => false), 3000, false);
      r.extra = "Kompass sichtbar " + (r.kompass ? "ja" : "NEIN");
    }, (r) => flott(r) && ruhig(r) && r.kompass && r.neuAnfragen === 0 && !r.pe.length);
    await lauf("F5", { titel: "zeit.js 404 → „Die Wortkette“: antwortet, Hinweis steht, keine Aufruf-Flut", fehlt: ["zeit"] }, async (pg, c, r) => {
      await ev(pg, () => { setTimeout(() => document.querySelector('#learnSubnav [data-sub="sub-wortkette"]').click(), 0); });
      await warte(1500);
    }, (r) => flott(r) && ruhig(r) && /geschmiedet/.test(r.nach.kette) && r.neuAnfragen === 0 && !r.pe.length);
    await lauf("F6", { titel: "zeit.js 404 → Wörterbuch, dann 10× tippen: antwortet, keine Anfrage-Flut", fehlt: ["zeit"] }, async (pg) => {
      await woerterbuch(pg); await tippe(pg, "#dictSearch", 10, "Hausaufgabe"); await warte(800);
    }, (r) => flott(r) && ruhig(r) && r.neuAnfragen === 0 && r.nach.neu && r.nach.neu.length === 0 && !r.pe.length);
    await lauf("F7", { titel: "zeit.js wieder da, Uhr +31 s → Wörterbuch holt genau zeit.js nach (einmal), danach ist alles da", fehlt: ["zeit"] }, async (pg, c, r, s) => {
      s.fehlt = new Set();
      await ev(pg, () => { window.__versatz = 31000; });
      await woerterbuch(pg);
      r.da = await mitFrist(pg.waitForFunction(() => VocabData.alleThemenDa(), null, { timeout: 5000 }).then(() => true, () => false), 6000, false);
      r.extra = "ganz " + (r.da ? "ja" : "NEIN");
    }, (r) => flott(r) && r.da && r.neuAnfragen === 1 && r.neuZeit === 1 && r.nach.worte > r.vor.worte && !r.pe.length);
    await lauf("F8", { titel: "zeit.js bleibt 404: ein Versuch nach 31 s, keiner bei 62 s (Pause jetzt 60 s), einer nach 92 s", fehlt: ["zeit"] }, async (pg, c, r, s) => {
      const n0 = s.nach.zeit || 0, z = [];
      await ev(pg, () => { window.__versatz = 31000; });
      await woerterbuch(pg); z.push((s.nach.zeit || 0) - n0);
      for (let i = 0; i < 3; i++) await woerterbuch(pg, 400);
      z.push((s.nach.zeit || 0) - n0);
      await ev(pg, () => { window.__versatz = 62000; });
      await woerterbuch(pg, 800); z.push((s.nach.zeit || 0) - n0);
      await ev(pg, () => { window.__versatz = 92000; });
      await woerterbuch(pg, 1000); z.push((s.nach.zeit || 0) - n0);
      r.z = z; r.extra = "zeit.js angefragt (Wörterbuch geöffnet) nach 31 s / noch 3× / 62 s / 92 s: " + z.join("/");
    }, (r) => flott(r) && r.z.join() === "1,1,1,2" && !r.pe.length);
    await lauf("F9", { titel: "offline (Uhr +31 s): kein neuer Versuch; wieder online: einer", fehlt: ["zeit"] }, async (pg, c, r) => {
      await woerterbuch(pg);   // online, Pause noch nicht um: kein Versuch (und das Stück mit dem Wörterbuch ist da)
      await c.setOffline(true);
      await ev(pg, () => { window.__versatz = 31000; });
      await woerterbuch(pg, 1000);
      const off = await stand(pg, 3000);
      await c.setOffline(false);
      await woerterbuch(pg, 1000);
      const on = await stand(pg, 3000);
      r.off = off.neu ? off.neu.length : null; r.on = on.neu ? on.neu.length : null;
      r.extra = "eingefügt offline " + r.off + ", wieder online " + r.on;
    }, (r) => flott(r) && r.off === 0 && r.on === 1 && !r.pe.length);
    await lauf("F10", { titel: "im Raum (LiveChat „drin“, Uhr +31 s): kein neuer Versuch; danach einer", fehlt: ["zeit"] }, async (pg, c, r) => {
      await woerterbuch(pg);   // Pause noch nicht um: kein Versuch
      await ev(pg, () => { window.__lageEcht = window.LiveChat.lage; window.LiveChat.lage = () => ({ lage: "drin" }); window.__versatz = 31000; });
      await woerterbuch(pg, 1000);
      const drin = await stand(pg, 3000);
      await ev(pg, () => { window.LiveChat.lage = window.__lageEcht; });
      await woerterbuch(pg, 1000);
      const raus = await stand(pg, 3000);
      r.drin = drin.neu ? drin.neu.length : null; r.raus = raus.neu ? raus.neu.length : null;
      r.extra = "eingefügt im Raum " + r.drin + ", danach " + r.raus;
    }, (r) => flott(r) && r.drin === 0 && r.raus === 1 && !r.pe.length);
  } finally { await srv.zu(); }
}
async function teilV(chromium) {
  console.log("\nV  KOMPASS-VORZEICHNER NACH DER ANMELDUNG (Chromium ohne Helfer, Lese-Betonung an, je Wortschatz-Datei " + WS_MS + " ms)   " + WURZEL + "\n");
  const SUPA_P = supaPfad(), SUPA = SUPA_P ? fs.readFileSync(SUPA_P) : null;
  const srv = await prüfserver();
  srv.wsMs = WS_MS;
  const basisTmp = process.env.TMPDIR || os.tmpdir();
  const lauf = async (name, konto) => {
    if (!fall(name)) return null;
    srv.konto = konto; srv.dbHalten = konto; srv.dbWarte = [];
    const tmp = fs.mkdtempSync(path.join(basisTmp, "v-"));
    process.env.TMPDIR = tmp;
    const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-proxy-server"] });
    const r = { pe: [] };
    try {
      const c = await br.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
      await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => {
        const u = route.request().url();
        if (konto && u.indexOf("https://" + MK.HOST + "/") === 0) {
          const los = () => MK.beantworten({ send: (m, p) => route.fulfill({ status: p.responseCode, headers: Object.fromEntries(p.responseHeaders.map((h) => [h.name, h.value])),
            body: Buffer.from(p.body, "base64") }).catch(() => {}) }, { requestId: 0, request: { url: u, method: route.request().method(), headers: route.request().headers() } }, 20);
          if (srv.dbHalten) srv.dbWarte.push(los); else los();
          return;
        }
        if (konto && SUPA && /^https:\/\/cdn\.jsdelivr\.net\/.*supabase/.test(u)) return route.fulfill({ status: 200, contentType: "text/javascript", body: SUPA });
        return route.abort();
      });
      await c.addInitScript(seitenMesser);
      await c.addInitScript(() => { try { localStorage.setItem("dma_lese_betonung", "1"); } catch (e) {} });
      if (konto) await c.addInitScript(MK.initSkript, JSON.stringify(MK.sitzung()));
      const pg = await c.newPage();
      pg.on("pageerror", (e) => r.pe.push(String(e.message || e).slice(0, 120)));
      await pg.goto(srv.basis + "/index.html", { waitUntil: "load", timeout: 60000 });
      await pg.waitForFunction(() => typeof ExerciseData !== "undefined" && window.LiveChat && window.DMA_TAFEL_STAND && document.readyState !== "loading"
        && document.querySelector('.tape-tab[data-target="view-learn"]'), null, { timeout: 60000 });
      /* der Kompass ist verdeckt vorgezeichnet (Ruhepause nach load) */
      r.vorgezeichnet = await pg.waitForFunction(() => { const a = document.getElementById("kompassArea"); return a && a.offsetParent === null && a.textContent.length > 50; }, null, { timeout: 20000 }).then(() => true, () => false);
      await pg.evaluate(() => { window.__kompassNeu = 0; const a = document.getElementById("kompassArea"); if (a) new MutationObserver(() => { window.__kompassNeu++; }).observe(a, { childList: true }); });
      /* „Lernen“: der Wortschatz startet in der Reihe (activateTab, nach Ruhepause und Übungsteil). Mit zurückgehaltener
         Anmeldung zeichnet die Seite die Karten erst danach – die Reihe läuft schon. */
      r.schritt = "Lernen";
      await pg.click('.tape-tab[data-target="view-learn"]');
      await pg.waitForFunction(() => window.__vok.ein.length >= 4, null, { timeout: 15000 });
      r.schritt = "Reihe";
      await warte(800);
      r.vorAnmeldung = await pg.evaluate(() => ({ n: window.__vok.ein.length, max: window.__vok.max, angemeldet: Boolean(typeof Backend !== "undefined" && Backend.currentProfile && Backend.currentProfile()) }));
      srv.dbFrei();
      if (konto) {
        r.angemeldet = await pg.waitForFunction(() => Boolean(typeof Backend !== "undefined" && Backend.currentUser && Backend.currentUser() && Backend.currentProfile && Backend.currentProfile()), null, { timeout: 15000 }).then(() => true, () => false);
        r.neuGezeichnet = await pg.waitForFunction(() => window.__kompassNeu > 0, null, { timeout: 12000 }).then(() => true, () => false);
        await warte(700);
      } else await warte(5000);
      r.nach = await pg.evaluate(() => ({ n: window.__vok.ein.length, max: window.__vok.max, da: VocabData.alleThemenDa(), kompassNeu: window.__kompassNeu }));
      r.srvMax = srv.max;
      await mitFrist(c.close().catch(() => {}), 8000, null);
    } catch (e) { r.fehler = "bei „" + (r.schritt || "Start") + "“: " + String(e.message || e).slice(0, 160); }
    finally {
      const zu = await mitFrist(br.close().then(() => true, () => false), 8000, false);
      if (!zu) { try { execFileSync("pkill", ["-9", "-f", tmp]); } catch (e) { /* schon weg */ } }
      process.env.TMPDIR = basisTmp;
      try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
    }
    return r;
  };
  const zeile = (r) => r.fehler ? "lief nicht durch: " + r.fehler : "vor der Anmeldung " + r.vorAnmeldung.n + " angefordert, danach " + r.nach.n + " von 26 (höchstens "
    + r.nach.max + " zugleich in der Seite, " + r.srvMax + " beim Server), Kompass vorgezeichnet " + (r.vorgezeichnet ? "ja" : "NEIN")
    + (r.angemeldet != null ? ", Profil vor der Freigabe " + (r.vorAnmeldung.angemeldet ? "JA" : "nein") + ", angemeldet " + (r.angemeldet ? "ja" : "NEIN") + ", verdeckt neu gezeichnet " + (r.neuGezeichnet ? "ja (" + r.nach.kompassNeu + "×)" : "NEIN") : "")
    + (r.pe.length ? ", Fehler: " + r.pe.slice(0, 2).join(" | ") : "");
  try {
    let r = await lauf("V0", false);
    if (r) sage(!r.fehler && r.vorgezeichnet && r.nach.n < 26 && r.nach.max <= 4 && !r.nach.da, "V0 Gast, Lese-Betonung an, „Lernen“: die Reihe bleibt (höchstens 4 zugleich, nicht alle 26 angefordert)", zeile(r));
    if (fall("V1") && !SUPA) sage(false, "V1 supabase-js nicht gefunden (SUPABASE_UMD) – nicht prüfbar");
    else {
      r = await lauf("V1", true);
      if (r) sage(!r.fehler && r.vorgezeichnet && !r.vorAnmeldung.angemeldet && r.angemeldet && r.neuGezeichnet && r.nach.n < 26 && r.nach.max <= 4 && !r.nach.da,
        "V1 Konto (Attrappe), Anmeldung fertig, während die Reihe läuft, Kompass verdeckt neu gezeichnet: die Reihe bleibt (höchstens 4, nicht alle 26)", zeile(r));
    }
  } finally { await srv.zu(); }
}

(async () => {
  const t0 = Date.now();
  if (NUR.includes("A")) {
    console.log("\nA  DATA-VOCAB.JS IM NACHGEBAUTEN BROWSER\n");
    const code = fs.readFileSync(path.join(WURZEL, "data-vocab.js"), "utf8");
    const r = await aPruefen(code), u = aUrteil(r);
    sage(u.A1, "A1 Helfer, alles im Speicher, eine Speicher-Antwort 300 ms, die ersten vier Skripte langsam: nach 50 ms laufen 25 Themen (nicht erst nach der langsamsten Antwort)", JSON.stringify(r.A1));
    sage(u.A2, "A2 zeit.js scheitert, kunst.js ohne Inhalt: Runde beendet, neuer Versuch erst nach 30 s und nur zeit.js, dann erst nach 60 s, offline nie, kunst.js nie, danach nichts mehr", JSON.stringify(r.A2));
  }
  if (NUR.includes("G")) {
    console.log("\nGA GEGENPROBE A (jede Zeile ist ok, wenn der Fehler AUFFÄLLT)\n");
    const alt = ausGit(VOR, "data-vocab.js");
    if (!alt) sage(false, "GA data-vocab.js aus " + VOR + " nicht lesbar");
    else {
      const g = aUrteil(await aPruefen(alt));
      sage(!g.A1, "GA A1: data-vocab.js aus " + VOR + " (wartet auf alle 26 Speicher-Antworten) fällt auf");
      sage(!g.A2, "GA A2: data-vocab.js aus " + VOR + " (kein „Runde beendet“, kein neuer Versuch) fällt auf");
    }
  }
  if (NUR.includes("F") || NUR.includes("V")) {
    const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), "p889a-"));
    process.env.TMPDIR = tmp;
    const { chromium } = require("/tmp/claude-0/node_modules/playwright");
    try {
      if (NUR.includes("F")) await teilF(chromium).catch((e) => sage(false, "F lief nicht durch", String(e.message || e).slice(0, 200)));
      if (NUR.includes("V")) await teilV(chromium).catch((e) => sage(false, "V lief nicht durch", String(e.message || e).slice(0, 200)));
    } finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {} }
  }
  console.log("\n  (" + Math.round((Date.now() - t0) / 1000) + " s)");
  console.log("\n" + (fehler ? fehler + " FEHL" : "alles grün"));
  process.exit(fehler ? 1 : 0);
})().catch((e) => { console.log("FEHLER", e && e.stack || e); process.exit(2); });
