// مساعد درب — smart driving tools. Everything is stored on the head unit (localStorage); nothing is sent anywhere.
// Uses from index.html: A (bridge), $, S, cfg, hav, rad, pad, wx, trip, closeAll, onBack.
(function () {
"use strict";

// ---------------- strings ----------------
const AT = {
ar: {
  aid: "مساعد درب", back: "رجوع", save: "حفظ", del: "حذف", open: "افتح", nav: "خذني هناك", none: "لا يوجد شيء بعد",
  bumpHere: "⚠️ مطب هنا", saveHere: "📍 احفظ المكان",
  bumpSaved: "تم حفظ المطب", placeSaved: "تم حفظ المكان", noGps: "ما فيه موقع GPS بعد",
  bumpAhead: "انتبه، مطب بعد {m} متر",
  t_morning: "مشوار الصباح", d_morning: "يتعلم مشاويرك المتكررة ويعرضها عليك بضغطة",
  t_remind: "ذكّرني لما أوصل", d_remind: "تذكير يطلع لك أول ما توصل المكان",
  t_traffic: "ذاكرة الزحمة", d_traffic: "وين توقفت ومتى، عشان تعرف وين الزحمة",
  t_route: "الخط اللي يوفّر", d_route: "يقارن طرقك لنفس المشوار ويقول لك الأسرع",
  t_bumps: "المطبات", d_bumps: "تحفظها مرة وحدة وينبهك بالصوت قبلها",
  t_places: "لقطة الطريق", d_places: "مرّيت على مكان عجبك؟ احفظه بضغطة",
  t_wash: "تغسل السيارة؟", d_wash: "يشوف المطر والغبار الأيام الجاية",
  t_lights: "وش هاللمبة؟", d_lights: "يشرح لك لمبات الطبلون: توقف ولا تكمل",
  t_money: "كم صرفت؟", d_money: "البنزين والمصاريف وكم يكلفك الكيلو",
  // morning / usual trips
  usualNow: "مشوارك المعتاد الحين", usualMorning: "مشوار الصباح المعتاد", usualTimes: "{n} مرات", leaveAt: "تطلع عادة {t}", takes: "ياخذ عادة {m} د",
  learning: "باقي يتعلم — سوق كم مشوار وبيطلع لك مشوارك المعتاد هنا.",
  // reminders
  remText: "وش أذكرك فيه؟", remHere: "لما أرجع هنا", remAt: "لما أوصل:", remList: "التذكيرات", remDone: "تم", remSaved: "تم حفظ التذكير",
  remNeedsPlace: "احفظ أماكن من «لقطة الطريق» عشان تختار منها",
  // traffic
  stoppedTimes: "توقفت هنا {n} مرات", usuallyAt: "غالباً الساعة {t}", avgStop: "متوسط التوقف {m} د",
  // routes
  routeA: "الطريق {x}", trips: "{n} مشاوير", avgTime: "متوسط {m} د", fastest: "الأسرع ✓", routeNeed: "يحتاج يشوفك تروح نفس المشوار من طريقين مختلفين على الأقل.",
  to: "إلى", from: "من",
  // bumps
  bumpsCount: "{n} مطبات محفوظة", delNear: "احذف أقرب مطب", delAll: "احذف الكل", bumpHint: "اضغط «مطب هنا» وأنت فوق المطب أو بعده مباشرة. بينبهك بالصوت لما تقرب منه وسرعتك فوق ١٥.",
  // places
  placeName: "اسم المكان",
  // wash
  washYes: "اغسلها ✓", washNo: "لا تغسلها الحين", washRain: "فيه مطر متوقع {d} (احتمال {p}٪)", washDust: "فيه غبار اليوم", washClear: "ما فيه مطر متوقع الأيام الجاية (أعلى احتمال {p}٪)",
  washNoData: "ما وصلت بيانات الطقس بعد — تأكد من الإنترنت.", today: "اليوم", tomorrow: "بكرة",
  // lights
  red: "أحمر • وقّف بأمان الحين", yellow: "أصفر • افحصها قريب", green: "أخضر/أزرق • للمعلومية",
  // money
  amount: "المبلغ (ريال)", liters: "لترات (اختياري)", cat: { fuel: "بنزين", wash: "غسيل", service: "صيانة", oil: "زيت", other: "أخرى" },
  lastFill: "آخر تعبئة: {v} ريال", thisMonth: "هذا الشهر: {v} ريال", perKm: "الكيلو يكلفك: {v} ريال", perKmNeed: "يحسب تكلفة الكيلو بعد تعبئتين",
  added: "تمت الإضافة", odo: "المسافة المسجلة: {v} كم",
},
en: {
  aid: "Darb assistant", back: "Back", save: "Save", del: "Delete", open: "Open", nav: "Take me there", none: "Nothing yet",
  bumpHere: "⚠️ Speed bump here", saveHere: "📍 Save this place",
  bumpSaved: "Speed bump saved", placeSaved: "Place saved", noGps: "No GPS fix yet",
  bumpAhead: "Careful, speed bump in {m} meters",
  t_morning: "Morning trip", d_morning: "Learns your regular trips and offers them in one tap",
  t_remind: "Remind me when I arrive", d_remind: "A reminder that pops up as soon as you get there",
  t_traffic: "Traffic memory", d_traffic: "Where and when you got stuck",
  t_route: "The faster route", d_route: "Compares your routes for the same trip",
  t_bumps: "Speed bumps", d_bumps: "Save once, get a voice warning before each one",
  t_places: "Road snapshot", d_places: "Passed a place you liked? Save it in one tap",
  t_wash: "Wash the car?", d_wash: "Checks rain and dust for the coming days",
  t_lights: "What's that light?", d_lights: "Dashboard lights explained: stop or carry on",
  t_money: "What did I spend?", d_money: "Fuel, expenses and cost per km",
  usualNow: "Your usual trip now", usualMorning: "Usual morning trip", usualTimes: "{n} times", leaveAt: "You usually leave at {t}", takes: "Usually takes {m} min",
  learning: "Still learning — drive a few trips and your usual one will show up here.",
  remText: "What should I remind you?", remHere: "When I come back here", remAt: "When I arrive at:", remList: "Reminders", remDone: "Done", remSaved: "Reminder saved",
  remNeedsPlace: "Save places in “Road snapshot” to pick from them",
  stoppedTimes: "Stopped here {n} times", usuallyAt: "Usually around {t}", avgStop: "Average stop {m} min",
  routeA: "Route {x}", trips: "{n} trips", avgTime: "Average {m} min", fastest: "Fastest ✓", routeNeed: "Needs to see you drive the same trip by at least two different routes.",
  to: "To", from: "From",
  bumpsCount: "{n} speed bumps saved", delNear: "Delete nearest", delAll: "Delete all", bumpHint: "Tap “Speed bump here” on or right after the bump. You get a voice warning when you approach it above 15 km/h.",
  placeName: "Place name",
  washYes: "Wash it ✓", washNo: "Don't wash it yet", washRain: "Rain expected {d} ({p}% chance)", washDust: "Dusty today", washClear: "No rain expected in the coming days (highest chance {p}%)",
  washNoData: "No weather data yet — check the internet.", today: "today", tomorrow: "tomorrow",
  red: "Red • stop safely now", yellow: "Yellow • get it checked soon", green: "Green/blue • information",
  amount: "Amount (SAR)", liters: "Liters (optional)", cat: { fuel: "Fuel", wash: "Wash", service: "Service", oil: "Oil", other: "Other" },
  lastFill: "Last fill-up: {v} SAR", thisMonth: "This month: {v} SAR", perKm: "Cost per km: {v} SAR", perKmNeed: "Cost per km shows after two fill-ups",
  added: "Added", odo: "Distance logged: {v} km",
}};
const T = k => (AT[cfg.lang] || AT.ar)[k];
const F = (k, o) => T(k).replace(/\{(\w)\}/g, (_, x) => o[x]);

// ---------------- data ----------------
const DEF = { places: [], bumps: [], rem: [], stops: [], trips: [], money: [], odo: 0, names: {} };
const D = Object.assign({}, DEF, S.get("aid", {}));
let dirty = false, savedAt = 0;
const save = now => { dirty = true; if (now || Date.now() - savedAt > 10000) { S.set("aid", D); savedAt = Date.now(); dirty = false; } };
setInterval(() => dirty && save(true), 15000);
const near = (a, b, m) => hav(a, b) * 1000 < m;
const fmtH = ms => { const d = new Date(ms), h = d.getHours(); return cfg.h24 ? `${pad(h)}:${pad(d.getMinutes())}` : `${h % 12 || 12}:${pad(d.getMinutes())} ${h < 12 ? (cfg.lang === "ar" ? "ص" : "AM") : (cfg.lang === "ar" ? "م" : "PM")}`; };
// a readable name for a spot: your saved place, else the street/district looked up once from OpenStreetMap and kept on the device
const gkey = p => p.lat.toFixed(3) + "," + p.lng.toFixed(3);
const geoQ = [], geoTried = new Set();
let geoBusy = false;
function geoNext() {
  if (geoBusy || !geoQ.length) return;
  const p = geoQ.shift(), k = gkey(p);
  if (D.names[k]) return geoNext();
  geoBusy = true;
  fetch(`https://nominatim.openstreetmap.org/reverse?format=json&zoom=17&lat=${p.lat}&lon=${p.lng}&accept-language=${cfg.lang}`)
    .then(r => r.json()).then(j => {
      const a = j.address || {}, n = [a.road || a.pedestrian || a.amenity || a.shop, a.neighbourhood || a.suburb || a.quarter || a.city_district].filter(Boolean);
      if (n.length) { D.names[k] = n.slice(0, 2).join("، "); save(true); if ($("aid").classList.contains("show")) show(view); }
    }).catch(() => {}).finally(() => setTimeout(() => { geoBusy = false; geoNext(); }, 1500));   // ≤1 request/second (OSM policy)
}
const placeName = p => {
  const pl = D.places.find(x => near(x, p, 350)); if (pl) return pl.n;
  const k = gkey(p); if (D.names[k]) return D.names[k];
  if (!geoTried.has(k)) { geoTried.add(k); geoQ.push({ lat: p.lat, lng: p.lng }); geoNext(); }   // one try per spot per session
  return `${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}`;
};
const navTo = p => A.openUrl ? (A.openUrl(`google.navigation:q=${p.lat},${p.lng}`) || A.openUrl(`geo:${p.lat},${p.lng}?q=${p.lat},${p.lng}`)) : 0;

// ---------------- alerts ----------------
function alertDrv(text) {
  if (A.speak) A.speak(text);
  const el = $("aidToast"); el.textContent = text; el.classList.add("show");
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 7000);
}
function note(text) { const el = $("aidToast"); el.textContent = text; el.classList.add("show"); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 3000); }

// ---------------- GPS engine (called from onLoc for every fix) ----------------
let lastP = null, stopAt = 0, stopP = null, cur = null, parkedAt = 0;
const warned = {};
window.aidLoc = function (p, kmh, acc, now) {
  if (!(acc < 60)) return;
  if (lastP && kmh > 3) { const d = hav(lastP, p); if (d < 0.6) { D.odo += d; if (cur) cur.km += d; } }
  // speed bumps: warn once per approach when heading toward one above 15 km/h
  D.bumps.forEach((b, i) => {
    const d = hav(p, b) * 1000, prev = lastP ? hav(lastP, b) * 1000 : 1e9;
    if (d < 170 && d < prev && kmh > 15 && now - (warned[i] || 0) > 120000) { warned[i] = now; alertDrv(F("bumpAhead", { m: Math.max(10, Math.round(d / 10) * 10) })); }
  });
  // place reminders: "here" ones arm after you leave (400 m), then fire within 150 m
  D.rem.forEach(r => {
    if (r.done) return;
    const d = hav(p, r) * 1000;
    if (d > 400) r.armed = true;
    if (r.armed && d < 150) { r.done = true; r.doneAt = now; alertDrv("🔔 " + r.text); save(true); }
  });
  // traffic memory: stops of 1.5–30 min while a trip is running
  if (kmh < 5) { if (!stopAt) { stopAt = now; stopP = p; } }
  else if (stopAt) {
    const dur = (now - stopAt) / 1000;
    if (cur && dur > 90 && dur < 1800) { D.stops.push({ lat: stopP.lat, lng: stopP.lng, t: stopAt, dur: Math.round(dur) }); D.stops = D.stops.slice(-400); save(); }
    stopAt = 0;
  }
  // trips: start when moving, end after 5 min parked; keep a coarse path (a point every ~800 m) to tell routes apart
  if (kmh > 10) {
    if (!cur) cur = { s: { lat: p.lat, lng: p.lng }, start: now, km: 0, path: [] };
    parkedAt = 0;
    const lp = cur.path[cur.path.length - 1];
    if (!lp || hav({ lat: lp[0], lng: lp[1] }, p) > 0.8) cur.path.push([+p.lat.toFixed(4), +p.lng.toFixed(4)]);
  } else if (cur) {
    if (!parkedAt) parkedAt = now;
    else if (now - parkedAt > 300000) {
      if (cur.km > 0.8) D.trips.push({ s: cur.s, e: { lat: p.lat, lng: p.lng }, start: cur.start, end: parkedAt, km: +cur.km.toFixed(2), path: cur.path.slice(0, 80) });
      D.trips = D.trips.slice(-200); cur = null; parkedAt = 0; save(true);
    }
  }
  lastP = p; D.lastP = p; save();
  if ($("aid").classList.contains("show") && view === "home") renderHome();
};

// ---------------- learning helpers ----------------
// group points that are within r meters of a group's first member
function cluster(items, get, r) {
  const g = [];
  for (const it of items) { const p = get(it); const c = g.find(x => near(x.c, p, r)); c ? c.items.push(it) : g.push({ c: p, items: [it] }); }
  return g.sort((a, b) => b.items.length - a.items.length);
}
const median = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const minsOfDay = ms => { const d = new Date(ms); return d.getHours() * 60 + d.getMinutes(); };
// the trip you usually make from here at this time of day (±90 min), or in the morning
function usualTrip(morning) {
  const here = lastP || D.lastP, nowM = minsOfDay(Date.now());
  let list = D.trips.filter(t => morning ? (minsOfDay(t.start) >= 300 && minsOfDay(t.start) <= 660) : Math.abs(minsOfDay(t.start) - nowM) <= 90);
  if (here && !morning) list = list.filter(t => near(t.s, here, 600));
  const g = cluster(list, t => t.e, 500).filter(x => x.items.length >= 2)[0];
  if (!g) return null;
  return { e: g.c, n: g.items.length, leave: median(g.items.map(t => minsOfDay(t.start))), mins: Math.round(median(g.items.map(t => (t.end - t.start) / 60000))) };
}
// same start+end, different paths → compare average durations
function routeGroups() {
  const pairs = [];
  for (const t of D.trips) {
    let pr = pairs.find(x => near(x.s, t.s, 600) && near(x.e, t.e, 600));
    if (!pr) pairs.push(pr = { s: t.s, e: t.e, trips: [] });
    pr.trips.push(t);
  }
  const out = [];
  for (const pr of pairs) {
    const routes = [];
    for (const t of pr.trips) {
      const same = r => { const a = r.ref.path, b = t.path; if (!a.length || !b.length) return true;
        const hit = b.filter(q => a.some(w => hav({ lat: q[0], lng: q[1] }, { lat: w[0], lng: w[1] }) < 0.5)).length; return hit / b.length > 0.7; };
      const r = routes.find(same); r ? r.trips.push(t) : routes.push({ ref: t, trips: [t] });
    }
    if (routes.length >= 2) {
      routes.forEach(r => r.avg = Math.round(r.trips.reduce((s, t) => s + (t.end - t.start) / 60000, 0) / r.trips.length));
      routes.sort((a, b) => a.avg - b.avg);
      out.push({ s: pr.s, e: pr.e, routes });
    }
  }
  return out;
}
// open Google Maps directions through a learned route's own points, so it follows that road
function navRoute(pr, r) {
  const pts = r.ref.path, way = pts.length > 2 ? [pts[Math.floor(pts.length / 3)], pts[Math.floor(2 * pts.length / 3)]] : [];
  const url = `https://www.google.com/maps/dir/?api=1&origin=${pr.s.lat},${pr.s.lng}&destination=${pr.e.lat},${pr.e.lng}&travelmode=driving` +
    (way.length ? "&waypoints=" + way.map(w => w.join(",")).join("|") : "");
  A.openUrl ? A.openUrl(url) : 0;
}

// ---------------- dashboard warning lights ----------------
const LIGHTS = [
  ["🌡️", "r", "حرارة المحرك", "Engine temperature", "المحرك سخن. وقّف بأمان وطفّ المحرك، ولا تفتح غطاء الردياتير وهو حار. افحص ماء الردياتير والمروحة.", "Engine is overheating. Pull over and switch off; never open the radiator cap while hot. Check coolant and fan."],
  ["🛢️", "r", "ضغط الزيت", "Oil pressure", "ضغط الزيت ضعيف. وقّف فوراً وطفّ المحرك — السواقة كذا تخرب المكينة. افحص مستوى الزيت.", "Oil pressure is low. Stop and switch off now — driving on can wreck the engine. Check the oil level."],
  ["🔋", "r", "البطارية / الشحن", "Battery / charging", "الدينمو ما يشحن. طفّ المكيف والأشياء الزايدة وروح أقرب ورشة قبل ما تفضى البطارية.", "The alternator isn't charging. Turn off A/C and extras and head to a workshop before the battery runs flat."],
  ["⚠️", "r", "الفرامل (!)", "Brake system (!)", "إما فرامل اليد مرفوعة، أو زيت الفرامل ناقص. نزّل فرامل اليد؛ إذا ظلت شغالة لا تكمل وافحص الفرامل.", "Either the parking brake is on or brake fluid is low. Release the parking brake; if it stays on, don't drive on — get the brakes checked."],
  ["🎈", "r", "الوسادة الهوائية", "Airbag", "خلل في نظام الوسائد الهوائية — ممكن ما تنفتح في حادث. افحصها بأسرع وقت.", "Airbag system fault — they may not deploy in a crash. Get it checked soon."],
  ["🔒", "r", "حزام الأمان", "Seatbelt", "أحد الركاب ما لبس الحزام.", "Someone isn't wearing a seatbelt."],
  ["🚪", "r", "باب مفتوح", "Door open", "باب أو الشنطة مو مسكّرة زين.", "A door or the tailgate isn't fully closed."],
  ["🔧", "y", "فحص المحرك", "Check engine", "خلل في المحرك أو الانبعاثات. إذا ثابتة: افحصها قريب. إذا تومض: خفف السرعة وافحصها اليوم (احتراق ناقص يخرب الدبة).", "Engine or emissions fault. Steady: get it scanned soon. Flashing: slow down and get it checked today (misfire can damage the catalytic converter)."],
  ["🛞", "y", "ضغط الكفرات", "Tire pressure", "كفر ضغطه ناقص. افحص الهواء في أقرب محطة.", "A tire is low. Check pressures at the next station."],
  ["(ABS)", "y", "ABS", "ABS", "نظام منع انغلاق الفرامل فيه خلل. الفرامل العادية شغالة، بس افحصه.", "Anti-lock brakes have a fault. Normal braking still works — get it checked."],
  ["🚙〰", "y", "التحكم بالثبات / A-TRAC", "Stability / traction (VSC, A-TRAC)", "إذا تومض وأنت ماشي: النظام شغال على طريق زلق — خفف. إذا ثابتة: النظام مطفي أو فيه خلل.", "Flashing while driving: the system is working on a slippery road — ease off. Steady: it's switched off or faulty."],
  ["⛽", "y", "البنزين قليل", "Low fuel", "عبّي قريب — باقي لك تقريباً ٥٠ كم أو أقل.", "Fill up soon — roughly 50 km or less left."],
  ["💧", "y", "ماء المساحات", "Washer fluid", "ماء المساحات خلص أو قليل.", "Washer fluid is low."],
  ["4WD", "g", "الدفع الرباعي", "4WD", "الدفع الرباعي شغال (4H / 4LO). ‏4LO للرمل والطلعات بسرعة بطيئة فقط.", "Four-wheel drive is engaged (4H / 4LO). Use 4LO only for sand and climbs at low speed."],
  ["❄️", "g", "المحرك بارد (أزرق)", "Engine cold (blue)", "المحرك لسه بارد — لا تضغط عليه قوي لين تطفى.", "Engine still cold — go easy until it turns off."],
  ["🔦", "g", "الأنوار العالية", "High beam", "الأنوار العالية شغالة — نزّلها إذا فيه سيارة قدامك.", "High beams are on — dip them for oncoming traffic."],
];

// ---------------- UI ----------------
const css = document.createElement("style");
css.textContent = `
#aid .aidQuick{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
#aid .aidQuick button{font-size:2.4rem;font-weight:700;padding:1.4rem;border-radius:1.6rem;background:var(--ac);color:var(--card)}
#aid .aidQuick button:last-child{background:var(--warn)}
#aidBody{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:1.2rem}
#aidGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem}
.aidT{background:var(--card);border:1px solid var(--line);border-radius:1.6rem;padding:1.1rem 1.4rem;text-align:start;display:flex;gap:1.2rem;align-items:flex-start}
.aidT i{font-style:normal;font-size:3.2rem;line-height:1}
.aidT b{display:block;font-size:1.9rem}.aidT small{display:block;font-size:1.2rem;color:var(--mu);margin-top:.3rem;line-height:1.35}
.aidT em{display:block;font-style:normal;font-size:1.4rem;color:var(--ac);margin-top:.4rem}
.aidC{background:var(--card);border:1px solid var(--line);border-radius:1.4rem;padding:1.4rem 1.6rem;font-size:1.8rem;display:flex;gap:1rem;align-items:center;flex-wrap:wrap}
.aidC .grow{flex:1;min-width:20rem}.aidC small{display:block;color:var(--mu);font-size:1.35rem;margin-top:.2rem}
.aidC button,.aidBtn{font-size:1.6rem;padding:.8rem 1.6rem;border-radius:99rem;border:1px solid var(--line);background:var(--bg)}
.aidC button.pri,.aidBtn.pri{background:var(--ac);color:var(--card);border-color:var(--ac)}
.aidC input{font:inherit;font-size:1.8rem;padding:.8rem 1.2rem;border-radius:1rem;border:1px solid var(--line);background:var(--bg);color:var(--tx);min-width:0;flex:1;user-select:text}
.aidBig{font-size:3rem;font-weight:700}
.lt{display:grid;grid-template-columns:5rem 1fr;gap:1.2rem;align-items:start}
.lt i{font-style:normal;font-size:3rem;text-align:center;border-radius:1rem;padding:.4rem 0}
.lt.r i{background:#ff3b3033}.lt.y i{background:#ffcc0033}.lt.g i{background:#34c75933}
.lt b{font-size:1.9rem}.lt .tag{font-size:1.2rem;margin-inline-start:.6rem;padding:.1rem .7rem;border-radius:99rem}
.lt.r .tag{background:#ff3b30;color:#fff}.lt.y .tag{background:#ffcc00;color:#000}.lt.g .tag{background:#34c759;color:#000}
#aidToast{position:fixed;top:2rem;left:50%;transform:translate(-50%,-150%);background:var(--warn);color:#fff;font-size:2.6rem;font-weight:700;
  padding:1.4rem 3rem;border-radius:99rem;z-index:20;transition:transform .3s;box-shadow:0 1rem 3rem rgba(0,0,0,.5);max-width:90vw;text-align:center}
#aidToast.show{transform:translate(-50%,0)}`;
document.head.append(css);
document.body.insertAdjacentHTML("beforeend", `<div id="aidToast"></div>
<div class="sheet" id="aid"><div class="bar"><button id="aidBack"></button><h2 style="flex:1;font-size:2.6rem" id="aidTitle"></h2><button id="aidClose"></button></div>
<div id="aidBody"></div></div>`);
let view = "home";
$("aidClose").onclick = () => $("aid").classList.remove("show");
$("aidBack").onclick = () => show("home");
window.openAid = () => { show("home"); $("aid").classList.add("show"); };
const prevBack = window.onBack;
window.onBack = () => { if ($("aid").classList.contains("show") && view !== "home") return show("home"); $("aid").classList.remove("show"); prevBack && prevBack(); };

const TOOLS = [["morning", "🌅"], ["remind", "🔔"], ["traffic", "⏳"], ["route", "🔀"], ["bumps", "⚠️"], ["places", "📍"], ["wash", "🚿"], ["lights", "💡"], ["money", "⛽"]];
function summary(k) {
  const month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
  switch (k) {
    case "morning": { const u = usualTrip(false) || usualTrip(true); return u ? `${T("to")} ${placeName(u.e)} · ${F("takes", { m: u.mins })}` : ""; }
    case "remind": { const n = D.rem.filter(r => !r.done).length; return n ? `${n} ⏰` : ""; }
    case "traffic": return D.stops.length ? `${cluster(D.stops, x => x, 300).length} 📍` : "";
    case "bumps": return D.bumps.length ? F("bumpsCount", { n: D.bumps.length }) : "";
    case "places": return D.places.length ? `${D.places.length} 📍` : "";
    case "wash": { const w = washVerdict(); return w ? w.title : ""; }
    case "money": { const v = D.money.filter(m => m.t >= +month).reduce((s, m) => s + m.sar, 0); return v ? F("thisMonth", { v: Math.round(v) }) : ""; }
  }
  return "";
}
function renderHome() {
  $("aidBody").innerHTML = `<div class="aidQuick"><button id="qPlace">${T("saveHere")}</button><button id="qBump">${T("bumpHere")}</button></div>
    <div id="aidGrid">${TOOLS.map(([k, ic]) => `<button class="aidT" data-k="${k}"><i>${ic}</i><span><b>${T("t_" + k)}</b><small>${T("d_" + k)}</small><em>${summary(k)}</em></span></button>`).join("")}</div>`;
  $("aidBody").querySelectorAll(".aidT").forEach(b => b.onclick = () => show(b.dataset.k));
  $("qPlace").onclick = addPlace; $("qBump").onclick = addBump;
}
function show(k) {
  view = k;
  $("aidBack").textContent = T("back"); $("aidClose").textContent = t.close; $("aidBack").style.visibility = k === "home" ? "hidden" : "visible";
  $("aidTitle").textContent = k === "home" ? T("aid") : T("t_" + k);
  if (k === "home") return renderHome();
  const B = $("aidBody"); B.innerHTML = ""; B.scrollTop = 0;
  const card = (html, cls) => { const d = document.createElement("div"); d.className = "aidC " + (cls || ""); d.innerHTML = html; B.append(d); return d; };
  const empty = txt => card(`<span class="grow mu">${txt || T("none")}</span>`);
  const here = () => lastP || D.lastP;

  if (k === "morning") {
    const now = usualTrip(false), morn = usualTrip(true);
    for (const [u, title] of [[now, T("usualNow")], [morn, T("usualMorning")]]) {
      if (!u) continue;
      const c = card(`<span class="grow"><small>${title}</small><span class="aidBig">${T("to")} ${placeName(u.e)}</span>
        <small>${F("leaveAt", { t: fmtH(new Date().setHours(0, u.leave, 0, 0)) })} · ${F("takes", { m: u.mins })} · ${F("usualTimes", { n: u.n })}</small></span><button class="pri">${T("nav")}</button>`);
      c.querySelector("button").onclick = () => navTo(u.e);
    }
    if (!now && !morn) empty(T("learning"));
  }

  if (k === "remind") {
    const c = card(`<input id="remT" placeholder="${T("remText")}"><button class="pri" id="remHere">${T("remHere")}</button>`);
    const pl = card(`<span>${T("remAt")}</span>${D.places.length ? D.places.map((p, i) => `<button data-n="${i}">${p.n}</button>`).join("") : `<small>${T("remNeedsPlace")}</small>`}`);
    const add = p => { const tx = $("remT").value.trim(); if (!tx) return $("remT").focus(); if (!p) return note(T("noGps"));
      D.rem.push({ text: tx, lat: p.lat, lng: p.lng, armed: p !== here(), at: Date.now() }); save(true); note(T("remSaved")); show("remind"); };
    $("remHere").onclick = () => add(here());
    pl.querySelectorAll("button").forEach(b => b.onclick = () => add(D.places[b.dataset.n]));
    D.rem.slice().reverse().forEach(r => {
      const d = card(`<span class="grow">${r.done ? "✓ " : "⏰ "}${r.text}<small>${placeName(r)}${r.done ? " · " + T("remDone") + " " + fmtH(r.doneAt) : ""}</small></span><button>${T("del")}</button>`);
      d.querySelector("button").onclick = () => { D.rem.splice(D.rem.indexOf(r), 1); save(true); show("remind"); };
    });
  }

  if (k === "traffic") {
    const g = cluster(D.stops, x => x, 300).slice(0, 8);
    if (!g.length) empty();
    g.forEach(x => {
      const c = card(`<span class="grow">${placeName(x.c)}<small>${F("stoppedTimes", { n: x.items.length })} · ${F("usuallyAt", { t: fmtH(new Date().setHours(0, median(x.items.map(s => minsOfDay(s.t))), 0, 0)) })} · ${F("avgStop", { m: Math.round(median(x.items.map(s => s.dur)) / 60) })}</small></span><button>${T("open")}</button>`);
      c.querySelector("button").onclick = () => A.openUrl && A.openUrl(`geo:${x.c.lat},${x.c.lng}?q=${x.c.lat},${x.c.lng}`);
    });
  }

  if (k === "route") {
    const gs = routeGroups();
    if (!gs.length) empty(T("routeNeed"));
    gs.forEach(pr => {
      card(`<span class="grow"><b>${T("from")} ${placeName(pr.s)} ${T("to")} ${placeName(pr.e)}</b></span>`);
      pr.routes.forEach((r, i) => {
        const c = card(`<span class="grow">${F("routeA", { x: (cfg.lang === "ar" ? ["أ", "ب", "ج", "د", "هـ"] : ["A", "B", "C", "D", "E"])[i] || i + 1 })}${i === 0 ? " · " + T("fastest") : ""}<small>${F("avgTime", { m: r.avg })} · ${F("trips", { n: r.trips.length })}</small></span><button class="${i === 0 ? "pri" : ""}">${T("nav")}</button>`);
        c.querySelector("button").onclick = () => navRoute(pr, r);
      });
    });
  }

  if (k === "bumps") {
    card(`<span class="grow aidBig">${F("bumpsCount", { n: D.bumps.length })}<small>${T("bumpHint")}</small></span>`);
    const c = card(`<button class="pri" id="bAdd">${T("bumpHere")}</button><button id="bNear">${T("delNear")}</button><button id="bAll">${T("delAll")}</button>`);
    $("bAdd").onclick = () => { addBump(); show("bumps"); };
    $("bNear").onclick = () => { const p = here(); if (!p || !D.bumps.length) return; let bi = 0;
      D.bumps.forEach((b, i) => { if (hav(p, b) < hav(p, D.bumps[bi])) bi = i; }); D.bumps.splice(bi, 1); save(true); show("bumps"); };
    $("bAll").onclick = () => { if (!D.bumps.length) return; if ($("bAll").dataset.sure) { D.bumps = []; save(true); show("bumps"); } else { $("bAll").dataset.sure = 1; $("bAll").textContent = "⚠️ " + T("delAll") + "?"; } };
  }

  if (k === "places") {
    card(`<button class="pri" id="pAdd">${T("saveHere")}</button>`).querySelector("button").onclick = () => { addPlace(); show("places"); };
    if (!D.places.length) empty();
    D.places.slice().reverse().forEach(p => {
      const c = card(`<input value="${p.n.replace(/"/g, "&quot;")}" placeholder="${T("placeName")}"><button class="pri">${T("nav")}</button><button>${T("del")}</button>`);
      c.querySelector("input").onchange = e => { p.n = e.target.value.trim() || p.n; save(true); };
      const [go, del] = c.querySelectorAll("button");
      go.onclick = () => navTo(p); del.onclick = () => { D.places.splice(D.places.indexOf(p), 1); save(true); show("places"); };
    });
  }

  if (k === "wash") {
    const w = washVerdict();
    if (!w) empty(T("washNoData"));
    else card(`<span class="grow"><span class="aidBig">${w.title}</span><small>${w.why}</small></span>`);
  }

  if (k === "lights") {
    const ar = cfg.lang === "ar";
    LIGHTS.forEach(([ic, c, na, ne, da, de]) => card(`<div class="lt ${c}"><i>${ic}</i><div><b>${ar ? na : ne}</b><span class="tag">${T({ r: "red", y: "yellow", g: "green" }[c])}</span><small>${ar ? da : de}</small></div></div>`));
  }

  if (k === "money") {
    let cat = "fuel";
    const f = card(`<input id="mAmt" type="number" inputmode="decimal" placeholder="${T("amount")}"><input id="mLit" type="number" inputmode="decimal" placeholder="${T("liters")}">
      <span class="chips" id="mCat">${Object.entries(T("cat")).map(([k2, v]) => `<button data-c="${k2}" class="${k2 === cat ? "on" : ""}">${v}</button>`).join("")}</span><button class="pri" id="mAdd">${T("save")}</button>`);
    f.querySelectorAll("#mCat button").forEach(b => b.onclick = () => { cat = b.dataset.c; f.querySelectorAll("#mCat button").forEach(x => x.className = x === b ? "on" : ""); $("mLit").style.display = cat === "fuel" ? "" : "none"; });
    $("mAdd").onclick = () => { const v = parseFloat($("mAmt").value); if (!(v > 0)) return $("mAmt").focus();
      D.money.push({ t: Date.now(), sar: v, l: parseFloat($("mLit").value) || 0, cat, odo: +D.odo.toFixed(1) }); save(true); note(T("added")); show("money"); };
    // stats
    const month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
    const mm = D.money.filter(m => m.t >= +month), fuel = D.money.filter(m => m.cat === "fuel");
    const byCat = Object.keys(T("cat")).map(c => [c, mm.filter(m => m.cat === c).reduce((s, m) => s + m.sar, 0)]).filter(x => x[1] > 0);
    let perKm = "";
    if (fuel.length >= 2) { const km = D.odo - fuel[0].odo, sar = fuel.slice(0, -1).reduce((s, m) => s + m.sar, 0); if (km > 20) perKm = F("perKm", { v: (sar / km).toFixed(2) }); }
    card(`<span class="grow"><span class="aidBig">${F("thisMonth", { v: Math.round(mm.reduce((s, m) => s + m.sar, 0)) })}</span>
      <small>${byCat.map(([c, v]) => `${T("cat")[c]}: ${Math.round(v)}`).join(" · ")}</small>
      <small>${fuel.length ? F("lastFill", { v: fuel[fuel.length - 1].sar }) : ""}${fuel.length ? " · " : ""}${perKm || T("perKmNeed")}</small>
      <small>${F("odo", { v: D.odo.toFixed(0) })}</small></span>`);
    D.money.slice(-15).reverse().forEach(m => {
      const c = card(`<span class="grow">${T("cat")[m.cat]} · ${m.sar} <small>${new Date(m.t).toLocaleDateString(cfg.lang === "ar" ? "ar-SA-u-nu-latn" : "en-GB")}${m.l ? " · " + m.l + " L" : ""}</small></span><button>${T("del")}</button>`);
      c.querySelector("button").onclick = () => { D.money.splice(D.money.indexOf(m), 1); save(true); show("money"); };
    });
  }
}

function addPlace() {
  const p = lastP || D.lastP; if (!p) return note(T("noGps"));
  const k = gkey(p); if (!D.names[k]) { geoQ.unshift({ lat: p.lat, lng: p.lng }); geoNext(); }
  D.places.push({ n: D.names[k] || new Date().toLocaleString(cfg.lang === "ar" ? "ar-SA-u-nu-latn" : "en-GB", { weekday: "short", hour: "numeric", minute: "2-digit" }), lat: p.lat, lng: p.lng, at: Date.now() });
  save(true); note(T("placeSaved"));
}
function addBump() {
  const p = lastP || D.lastP; if (!p) return note(T("noGps"));
  if (!D.bumps.some(b => near(b, p, 40))) D.bumps.push({ lat: +p.lat.toFixed(6), lng: +p.lng.toFixed(6) });
  save(true); note(T("bumpSaved"));
}

// rain chance from the weather forecast (index.html stores wx.rain = [today, +1, +2, +3])
function washVerdict() {
  if (typeof wx === "undefined" || !wx || !wx.rain) return null;
  const days = wx.rain.slice(0, 4), max = Math.max.apply(null, days), i = days.findIndex(p => p >= 40);
  const dayName = n => n === 0 ? T("today") : n === 1 ? T("tomorrow") : new Date(Date.now() + n * 864e5).toLocaleDateString(cfg.lang === "ar" ? "ar-SA" : "en-GB", { weekday: "long" });
  if (i >= 0) return { title: T("washNo"), why: F("washRain", { d: dayName(i), p: days[i] }) };
  if (wx.dust > 250) return { title: T("washNo"), why: T("washDust") };
  return { title: T("washYes"), why: F("washClear", { p: max }) };
}
})();
