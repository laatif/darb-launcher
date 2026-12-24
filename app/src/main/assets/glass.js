// "Glass" launcher: big dark live map + digital speed panel, then weather/clock, prayer and media cards, then a glass dock.
// Reads shared state from index.html (cfg, t, wx, times, curSpeed, curMediaT/A, mediaApp, apps …); draws only while the layout is active.
(function () {
"use strict";

const css = document.createElement("style");
css.textContent = `
#glass{display:none;flex:1;min-height:0;flex-direction:column;gap:1rem}
[data-l=glass] #glass{display:flex}
[data-l=glass] #top,[data-l=glass] #obd,[data-l=glass] #dock,[data-l=glass] #strip,[data-l=glass] #big{display:none!important}
[data-l=glass] body{background:radial-gradient(ellipse at 50% 0,#1d2026,#0b0c0f 70%)!important}
[data-l=glass] #wall{display:none!important}
/* OpenStreetMap tiles turned dark (street names stay in Arabic); Esri dark tiles are the fallback */
.glDark .leaflet-tile{filter:invert(1) hue-rotate(180deg) brightness(.82) contrast(.92) saturate(.55)}
.gl{background:linear-gradient(180deg,rgba(255,255,255,.075),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.09);border-radius:1.8rem;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 .8rem 2rem rgba(0,0,0,.35);position:relative;overflow:hidden;color:#eef0f4}
#glHead{display:flex;justify-content:space-between;align-items:center;padding:0 1rem;font-size:1.6rem;color:#c9ccd3;direction:ltr}
#glHead b{font-size:1.7rem;letter-spacing:.12em;display:flex;align-items:center;gap:.6rem}
#glHead svg{width:2.6rem;height:2.6rem}
#glRow1{flex:1.7;min-height:0;display:grid;grid-template-columns:2.6fr 1fr;gap:1rem;direction:ltr}
#glMap{background:#111316}
#glMapEl{position:absolute;inset:0;background:#111316}
#glMap .mbtn{position:absolute;z-index:500;background:rgba(20,22,26,.85);border:1px solid rgba(255,255,255,.12);color:#e8e8ea;border-radius:1rem;font-size:1.6rem;min-width:3.8rem;height:3.8rem;padding:0 1rem}
#glZoom{position:absolute;z-index:500;left:1rem;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:.6rem}
#glZoom .mbtn{position:static}
#glMapOpen{top:1rem;left:1rem}#glRecenter{bottom:1rem;right:1rem}
.leaflet-control-attribution{background:rgba(0,0,0,.45)!important;color:#888!important;font-size:9px!important}
.leaflet-control-attribution a{color:#aaa!important}
.glMe{width:30px;height:30px;border-radius:50%;background:rgba(255,159,10,.25);border:2px solid #ff9f0a;display:grid;place-items:center;box-shadow:0 0 18px rgba(255,159,10,.55)}
.glMe::after{content:"";width:12px;height:12px;border-radius:50%;background:#30d158;box-shadow:0 0 8px #30d158}
#glSpeed{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.6rem;direction:rtl}
#glSpdN{font-size:6rem;font-weight:700;line-height:1}#glSpdN.fast{color:#ff453a}
#glSpdU{font-size:1.6rem;color:#9a9ea8}
#glBars{display:flex;gap:.3rem;margin-top:1rem;direction:ltr;width:86%}
#glBars i{flex:1;height:2.2rem;border-radius:.3rem;background:rgba(255,255,255,.12)}
#glBars i.on{background:#e8eaee}#glBars i.on.hi{background:#ff9f0a}#glBars i.on.max{background:#ff453a}
#glRpm{font-size:1.3rem;color:#9a9ea8}
#glRow2{flex:1;min-height:11rem;display:grid;grid-template-columns:1.25fr 1.55fr 1.3fr .28fr;gap:1rem;direction:ltr}
#glWx{display:grid;grid-template-columns:auto 1fr;gap:1.2rem;padding:1rem;direction:rtl}
#glSky{width:8rem;border-radius:1.3rem;position:relative;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:.8rem;overflow:hidden}
#glSky .orb{position:absolute;top:.8rem;left:50%;transform:translateX(-50%);font-size:3rem}
#glSky b{font-size:2.2rem;font-weight:600;text-shadow:0 1px 4px rgba(0,0,0,.4)}#glSky small{font-size:1.15rem;opacity:.9;text-align:center}
#glClock{display:flex;flex-direction:column;justify-content:center;gap:.3rem;min-width:0;white-space:nowrap}
#glT{font-size:3.5rem;font-weight:600;line-height:1}#glT small{font-size:1.6rem;color:#a4a8b2;margin-inline-start:.4rem}
#glD,#glH{font-size:1.3rem;color:#a4a8b2;overflow:hidden;text-overflow:ellipsis}
#glPr{display:grid;grid-template-columns:6.5rem minmax(0,1fr);gap:1rem;padding:1rem 1.4rem;direction:rtl}
#glPr svg{width:100%;height:100%}
#glPrN{font-size:1.2rem;color:#a4a8b2}#glPrName{font-size:2.1rem;font-weight:700;color:#ffd60a}#glPrTime{font-size:1.5rem;white-space:nowrap}
#glPrList{display:flex;justify-content:space-between;gap:.4rem;margin-top:.5rem;font-size:.95rem;color:#8a8e98;text-align:center;white-space:nowrap}
#glPrList b{display:block;font-size:1.05rem;color:#c9ccd3;font-weight:500}#glPrList .on b,#glPrList .on{color:#ffd60a}
#glMu{display:grid;grid-template-columns:auto 1fr;gap:1.2rem;padding:1rem;align-items:center;direction:rtl}
#glArt{width:7.5rem;height:7.5rem;border-radius:1.3rem;background:rgba(255,255,255,.08);display:grid;place-items:center}
#glArt svg,#glMuSide svg{width:4rem;height:4rem;stroke:#e8eaee;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#glMuT{font-size:2.1rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#glMuA{font-size:1.4rem;color:#a4a8b2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#glMuC{display:flex;gap:.8rem;margin-top:.6rem;direction:ltr;justify-content:flex-end}
#glMuC button{width:3.8rem;height:3.8rem;border-radius:1rem;background:rgba(255,255,255,.08);color:#e8eaee;font-size:1.6rem}
#glMuC #glPlay{background:#8e9bd6;color:#0b0c0f}
#glMuSide{display:grid;place-items:center}
#glDock{display:flex;gap:1rem;align-items:stretch;height:6.6rem;direction:ltr}
#glQuick{display:grid;grid-template-columns:1fr 1fr;gap:.4rem;padding:.5rem;width:10rem}
#glQuick button{border-radius:.9rem;background:rgba(255,255,255,.08);display:grid;place-items:center}
#glQuick svg{width:1.7rem;height:1.7rem;stroke:#e8eaee;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.glA{flex:1;display:grid;place-items:center;border-radius:1.6rem;min-width:0}
.glA svg{width:3.2rem;height:3.2rem;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.glA img{width:3.8rem;height:3.8rem;border-radius:22%}
.glSep{width:2px;background:rgba(255,255,255,.12);margin:1.6rem .2rem;border-radius:2px}
.glA:active,#glQuick button:active,#glMuC button:active{transform:scale(.95)}`;
document.head.append(css);

const sv = (d, c) => `<svg viewBox="0 0 24 24" style="stroke:${c || "#e8eaee"}">${d}</svg>`;
const I = {
  apps: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8 17 3"/><circle cx="15" cy="14" r="3"/><path d="M6 12h4M6 16h4"/>',
  more: '<circle cx="6" cy="12" r="1.2" fill="#e8eaee"/><circle cx="12" cy="12" r="1.2" fill="#e8eaee"/><circle cx="18" cy="12" r="1.2" fill="#e8eaee"/>',
  phone: '<path d="M5 3h3.5l1.5 4.5-2.2 1.4a12 12 0 0 0 7.3 7.3l1.4-2.2L21 15.5V19a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  nav: '<path d="M21 3 3 10.5l7.5 3 3 7.5z"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r=".8"/>',
  bt: '<path d="m7 7 10 10-5 4V3l5 4L7 17"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  car: '<path d="M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2M19 16v2"/><circle cx="8" cy="13.5" r="1"/><circle cx="16" cy="13.5" r="1"/>'
};
const logo = '<svg viewBox="0 0 24 24" fill="none" stroke="#e8eaee" stroke-width="2" stroke-linecap="round"><path d="M8 21 11 3M16 21 13 3"/><path d="M12 7v2M12 12v2M12 17v2" stroke-width="1.4"/></svg>';
// crescent over a mosque dome, drawn in simple shapes
const mosque = `<svg viewBox="0 0 90 100"><defs><linearGradient id="gm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f4b"/><stop offset="1" stop-color="#1b1e24"/></linearGradient></defs>
<rect x="0" y="0" width="90" height="100" rx="12" fill="url(#gm)"/><path d="M58 22a12 12 0 1 1-11-16 9.5 9.5 0 1 0 11 16z" fill="#ffd60a"/>
<path d="M20 96V70q0-16 25-24 25 8 25 24v26z" fill="#2b2f38" stroke="#4a4f5c"/><rect x="10" y="58" width="6" height="38" fill="#2b2f38" stroke="#4a4f5c"/><rect x="74" y="58" width="6" height="38" fill="#2b2f38" stroke="#4a4f5c"/>
<path d="M40 96V82a5 5 0 0 1 10 0v14" fill="#ffd60a" opacity=".55"/></svg>`;

const root = document.createElement("section");
root.id = "glass";
root.innerHTML = `
<div id="glHead"><span id="glClk" class="num"></span><b>${logo}DARB</b></div>
<div id="glRow1">
  <div class="gl" id="glMap"><div id="glMapEl"></div><button class="mbtn" id="glMapOpen">⤢</button>
    <div id="glZoom"><button class="mbtn" id="glZin">+</button><button class="mbtn" id="glZout">−</button></div><button class="mbtn" id="glRecenter">◎</button></div>
  <div class="gl" id="glSpeed"><div id="glSpdN" class="num">0</div><div id="glSpdU"></div><div id="glBars"></div><div id="glRpm" class="num"></div></div>
</div>
<div id="glRow2">
  <div class="gl" id="glWx"><div id="glSky"><span class="orb"></span><b class="num" id="glTemp">--°</b><small id="glWxD"></small></div>
    <div id="glClock"><div id="glT" class="num"></div><div id="glD"></div><div id="glH"></div></div></div>
  <div class="gl" id="glPr">${mosque}<div><div id="glPrN"></div><div id="glPrName"></div><div id="glPrTime" class="num"></div><div id="glPrList"></div></div></div>
  <div class="gl" id="glMu"><div id="glArt">${sv(I.music)}</div><div style="min-width:0"><div id="glMuT"></div><div id="glMuA"></div>
    <div id="glMuC"><button data-c="prev">⏮</button><button data-c="play" id="glPlay">▶</button><button data-c="next">⏭</button></div></div></div>
  <button class="gl" id="glMuSide">${sv(I.music)}</button>
</div>
<div id="glDock"><div class="gl" id="glQuick"><button data-q="wifi">${sv(I.wifi)}</button><button data-q="bt">${sv(I.bt)}</button><button data-q="aid">${sv(I.car)}</button><button data-q="set">${sv(I.gear)}</button></div><div id="glApps" style="display:flex;gap:1rem;flex:1;min-width:0"></div></div>`;
$("obd").before(root);

// ----- actions -----
const openMedia = () => A.open(mediaApp || firstApp(["com.spotify.music", "YOUTUBE"]) || "");
root.querySelectorAll("#glMuC button").forEach(b => b.onclick = () => { A.mediaCmd(b.dataset.c); setTimeout(pollMedia, 400); });
$("glArt").onclick = $("glMuT").onclick = $("glMuSide").onclick = openMedia;
root.querySelectorAll("#glQuick button").forEach(b => b.onclick = () => ({ wifi: () => A.settings("wifi"), bt: () => A.settings("bt"), aid: () => window.openAid && openAid(), set: openSettings })[b.dataset.q]());
$("glWx").onclick = () => window.openAid && openAid();
$("glMapOpen").onclick = () => A.open(firstApp(["com.google.android.apps.maps", "com.waze"]) || "");

function renderDock() {
  const fixed = [
    ["apps", "#64a8ff", openDrawer],
    ["cal", "#ff6b6b", () => A.open(findApp(/calendar|تقويم/i) || "")],
    ["radio", "#ffb340", () => A.open(findApp(/radio|\.fm|tuner/i) || "")],
    ["more", "#e8eaee", openSettings]];
  const tail = [
    ["phone", "#30d158", () => A.open(firstApp(["com.android.dialer", "com.google.android.dialer", "com.zjinnova.zlink"]) || findApp(/bt|phone|dial/i) || "")],
    ["music", "#ff6ba8", openMedia],
    ["nav", "#5ee0d0", () => A.open(firstApp(["com.google.android.apps.maps", "com.waze"]) || "")]];
  const pins = S.get("pins", []).map(p => apps.find(a => a.p === p)).filter(Boolean).slice(0, 4);
  const box = $("glApps");
  box.innerHTML = fixed.map(([k, c], i) => `<button class="gl glA" data-f="${i}">${sv(I[k], c)}</button>`).join("") + `<span class="glSep"></span>` +
    pins.map(a => { const s = ic(a.p); return `<button class="gl glA" data-p="${a.p}">${s ? `<img src="${s}">` : `<b style="font-size:2.4rem">${a.l[0]}</b>`}</button>`; }).join("") +
    tail.map(([k, c], i) => `<button class="gl glA" data-t="${i}">${sv(I[k], c)}</button>`).join("");
  box.querySelectorAll("[data-f]").forEach(b => b.onclick = () => fixed[b.dataset.f][2]());
  box.querySelectorAll("[data-t]").forEach(b => b.onclick = () => tail[b.dataset.t][2]());
  box.querySelectorAll("[data-p]").forEach(b => b.onclick = () => A.open(b.dataset.p));
}

// ----- live dark map (Leaflet + CARTO dark tiles; follows you until you drag it) -----
let map = null, me = null, follow = true;
function initMap() {
  if (map || !window.L) return;
  const LF = window.L;   // Darb already uses the name "L" for its language table
  const p = (typeof here !== "undefined" && here) || pos;
  map = LF.map("glMapEl", { zoomControl: false, attributionControl: true }).setView([p.lat, p.lng], 16);
  // OpenStreetMap (made dark with a CSS filter); after a few failed tiles switch to Esri's dark gray canvas
  const osm = LF.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" });
  let fails = 0, switched = false;
  osm.on("tileerror", () => {
    if (switched || ++fails < 4) return;
    switched = true; map.removeLayer(osm); $("glMapEl").classList.remove("glDark");
    LF.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}", { maxZoom: 16, attribution: "© Esri" }).addTo(map);
    LF.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}", { maxZoom: 16 }).addTo(map);
  });
  osm.on("tileload", () => fails = 0);
  $("glMapEl").classList.add("glDark"); osm.addTo(map);
  me = LF.marker([p.lat, p.lng], { icon: LF.divIcon({ className: "", html: '<div class="glMe"></div>', iconSize: [30, 30], iconAnchor: [15, 15] }) }).addTo(map);
  map.on("dragstart", () => follow = false);
  $("glZin").onclick = () => map.zoomIn(); $("glZout").onclick = () => map.zoomOut();
  $("glRecenter").onclick = () => { follow = true; map.setView(me.getLatLng(), 16); };
}
window.glassLoc = (lat, lng) => { if (!map) return; me.setLatLng([lat, lng]); if (follow) map.panTo([lat, lng], { animate: true }); };

// ----- refresh (every second while the layout is shown) -----
for (let i = 0; i < 22; i++) $("glBars").insertAdjacentHTML("beforeend", "<i></i>");
const skyBg = { sun: "linear-gradient(180deg,#4a90d9,#f5c26b)", night: "linear-gradient(180deg,#0e1a3a,#3a3f7a)", cloud: "linear-gradient(180deg,#6b7a8c,#a8b3bf)",
  cloudn: "linear-gradient(180deg,#1c222c,#3c4552)", fog: "linear-gradient(180deg,#8d949a,#c5c9cc)", rain: "linear-gradient(180deg,#334050,#5e6b7a)",
  storm: "linear-gradient(180deg,#14161e,#3a3550)", snow: "linear-gradient(180deg,#9fb2c6,#e3ebf2)", dust: "linear-gradient(180deg,#9a6a35,#dcb070)" };
function refresh() {
  if (cfg.layout !== "glass") return;
  initMap(); if (map) map.invalidateSize();
  $("glClk").textContent = $("time").textContent;
  $("glT").innerHTML = `${$("time").textContent}<small>${$("ampm").textContent}</small>`;
  $("glD").textContent = $("greg").textContent; $("glH").textContent = $("hijri").textContent;
  // weather tile
  if (typeof wx !== "undefined" && wx) {
    const k = kind(wx); $("glSky").style.background = skyBg[k]; $("glSky").querySelector(".orb").textContent = icon(k);
    $("glTemp").textContent = Math.round(wx.temp) + "°"; $("glWxD").textContent = desc(wx);
  } else $("glSky").style.background = skyBg.night;
  // speed + segmented meter
  const v = Math.round(curSpeed || 0), lit = Math.min(22, Math.round(v / 200 * 22));
  $("glSpdN").textContent = v; $("glSpdN").classList.toggle("fast", cfg.warn > 0 && v > cfg.warn); $("glSpdU").textContent = t.kmh;
  [...$("glBars").children].forEach((b, i) => b.className = i < lit ? "on" + (i >= 17 ? " max" : i >= 12 ? " hi" : "") : "");
  $("glRpm").textContent = obdAt && Date.now() - obdAt < 5000 && obdLast.rpm != null ? obdLast.rpm + " RPM" : "";
  // next prayer + the five times
  if (times.length) {
    const now = new Date(); let i = times.findIndex(x => x > now); const tomorrow = i < 0; if (tomorrow) i = 0;
    $("glPrN").textContent = cfg.lang === "ar" ? "الصلاة القادمة" : "Next prayer";
    $("glPrName").textContent = t.prayers[i];
    const at = tomorrow ? prayerTimes(new Date(Date.now() + 864e5), pos)[0] : times[i];
    const f = d => cfg.h24 ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : `${d.getHours() % 12 || 12}:${pad(d.getMinutes())} ${d.getHours() < 12 ? t.am : t.pm}`;
    $("glPrTime").textContent = f(at);
    $("glPrList").innerHTML = [0, 2, 3, 4, 5].map(k => `<span class="${k === i ? "on" : ""}">${t.prayers[k]}<b class="num">${f(times[k]).replace(/ .*/, "")}</b></span>`).join("");
  }
  // media
  $("glMuT").textContent = curMediaT || t.media; $("glMuA").textContent = curMediaT ? curMediaA : t.nothing;
  $("glPlay").textContent = $("mPlay").textContent;
}
setInterval(refresh, 1000);
window.glassApply = () => { if (cfg.layout === "glass") { renderDock(); refresh(); setTimeout(() => map && map.invalidateSize(), 200); } };
})();
