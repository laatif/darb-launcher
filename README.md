# درب — Darb car launcher

Minimal, fast Arabic home screen for landscape Android head units (built for a 14.6" TS10 / UIS7862; scales to any landscape resolution).

- Clock, Gregorian + Umm al-Qura Hijri date (tap the clock for a full-screen night-clock screensaver)
- Next-prayer countdown (Umm al-Qura method, follows GPS location, Madinah by default)
- Live OBD-II from an ELM327 adapter (Bluetooth or Wi-Fi): RPM, coolant, battery volts, fuel, engine load, throttle, intake temp; OBD speed replaces GPS speed when connected
- GPS speedometer + trip (distance, drive time, top speed; auto new trip after 3 h parked)
- Google Maps card (live map of where you are; tap it to open Google Maps)
- Now-playing card (tap it to open the playing app) with ⏮ ⏯ ⏭ for NewPipe, Spotify, YouTube, etc.
- Dock of pinned apps + searchable app drawer (long-press to pin/unpin)
- Weather (Open-Meteo, no API key) with a matching animated wallpaper: sunny, clear night, cloudy, fog, rain, storm with lightning, snow, dust; or pick one fixed, or turn it off
- Launcher manager: 10 launchers (Glass: dark live map, digital speed, weather/clock, prayer and music cards, glass dock — the default) in one APK with a preview picker — Classic, Map first, Driver, Gauges (round speedometer + RPM), Cockpit (round gauge + curved metal side buttons), Dashboard (side app rail), Big buttons (6 huge driving actions), App tiles, Minimal
- 5 themes: White, Night, Sand, Olive, Black
- Screensaver (tap the clock): time, date, weather, live speed, now playing; pick its color and what it shows
- مساعد درب (Assistant): learned morning/usual trips, remind-me-when-I-arrive, traffic memory, faster-route comparison, speed-bump voice warnings, saved places, car-wash advice (rain/dust forecast), dashboard warning-light guide, fuel & expenses with cost per km — all stored on the head unit
- Arabic / English interface (switch in Darb settings)
- Darb settings tile in the dock: theme, accent color, text size, icon size, dock labels, which cards show and their order, which OBD readings show, OBD reader, speed alert, 12/24 h, system bar, reset
- iOS App Library–style "All apps" icon

## Structure
- `app/src/main/assets/index.html` — the whole UI (HTML/CSS/JS). Open it in a desktop browser to preview with fake data.
- `Bridge.kt` — what the UI can call as `window.Android` (apps, icons, open, media, settings, immersive).
- `MainActivity.kt` — full-screen WebView registered as a HOME launcher; pushes GPS fixes to `onLoc()`.

## Build
Every push to `main` builds a signed APK via GitHub Actions and publishes it as the `latest` release.
Signing uses the repo secrets `KEYSTORE_B64` and `KEYSTORE_PASSWORD` (keep the same key so updates install over the old version).

## First run on the head unit
1. Install `Darb.apk`, open it, allow location.
2. Settings ⚙ → «اجعل درب الواجهة الرئيسية» → choose Darb.
3. Pair the OBD adapter in Android Bluetooth settings; Darb auto-picks it (or choose it under ⚙ → قارئ OBD). Turn off AGAMA's OBD — an ELM327 accepts only one app at a time.
4. Settings ⚙ → «عرض اسم المقطع» → enable Darb (shows the song/video title; buttons work without it).
