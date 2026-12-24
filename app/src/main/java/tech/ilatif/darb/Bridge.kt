package tech.ilatif.darb

import android.Manifest
import android.annotation.SuppressLint
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.media.AudioManager
import android.media.MediaMetadata
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.SystemClock
import android.provider.Settings
import android.util.Base64
import android.view.KeyEvent
import android.webkit.JavascriptInterface
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream

/** Everything the HTML UI can ask Android for, exposed as window.Android. */
private val OBD_NAME = Regex("obd|elm|v-?link|vgate|konnwei|icar|veepeak|carista|obdii|ios-vlink|android-vlink|kiwi|scan", RegexOption.IGNORE_CASE)

class Bridge(private val act: MainActivity) : LocationListener {
    private val pm = act.packageManager
    private val prefs = act.getSharedPreferences("darb", Context.MODE_PRIVATE)
    private val iconCache = HashMap<String, String>()

    // ---------- apps ----------
    @JavascriptInterface
    fun apps(): String {
        val i = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
        val out = JSONArray()
        pm.queryIntentActivities(i, 0)
            .filter { it.activityInfo.packageName != act.packageName }
            .map { it.loadLabel(pm).toString() to it.activityInfo.packageName }
            .distinctBy { it.second }
            .sortedBy { it.first.lowercase() }
            .forEach { out.put(JSONObject().put("l", it.first).put("p", it.second)) }
        return out.toString()
    }

    @JavascriptInterface
    fun icon(pkg: String): String = iconCache.getOrPut(pkg) {
        try {
            val d = pm.getApplicationIcon(pkg)
            val b = Bitmap.createBitmap(128, 128, Bitmap.Config.ARGB_8888)
            d.setBounds(0, 0, 128, 128); d.draw(Canvas(b))
            val s = ByteArrayOutputStream(); b.compress(Bitmap.CompressFormat.PNG, 100, s)
            "data:image/png;base64," + Base64.encodeToString(s.toByteArray(), Base64.NO_WRAP)
        } catch (e: Exception) { "" }
    }

    @JavascriptInterface
    fun open(pkg: String): Boolean {
        val i = pm.getLaunchIntentForPackage(pkg) ?: return false
        act.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        return true
    }

    @JavascriptInterface
    fun appInfo(pkg: String) = act.startActivity(
        Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$pkg"))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    )

    @JavascriptInterface
    fun settings(which: String) {
        val action = when (which) {
            "home" -> Settings.ACTION_HOME_SETTINGS
            "media" -> "android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS"
            "wifi" -> Settings.ACTION_WIFI_SETTINGS
            "bt" -> Settings.ACTION_BLUETOOTH_SETTINGS
            else -> Settings.ACTION_SETTINGS
        }
        try { act.startActivity(Intent(action).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
        catch (e: Exception) { act.startActivity(Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
    }

    // ---------- voice + notices (work even while another app is on screen) ----------
    private var tts: android.speech.tts.TextToSpeech? = null
    private var ttsReady = false

    @JavascriptInterface
    fun speak(text: String) {
        val t = tts
        if (t == null) {
            tts = android.speech.tts.TextToSpeech(act) { st ->
                ttsReady = st == android.speech.tts.TextToSpeech.SUCCESS
                if (ttsReady) {
                    val ar = java.util.Locale("ar")
                    if (tts?.isLanguageAvailable(ar) ?: -1 >= 0) tts?.language = ar
                    tts?.speak(text, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, "darb")
                }
            }
        } else if (ttsReady) t.speak(text, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, "darb")
        toast(text)
    }

    @JavascriptInterface
    fun toast(text: String) = act.runOnUiThread {
        android.widget.Toast.makeText(act, text, android.widget.Toast.LENGTH_LONG).show()
    }

    /** Opens a navigation / map link (google.navigation:, geo:, https://maps…) in the best app. */
    @JavascriptInterface
    fun openUrl(url: String): Boolean = try {
        act.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); true
    } catch (e: Exception) { false }

    // ---------- immersive ----------
    @JavascriptInterface
    fun getImmersive() = prefs.getBoolean("immersive", false)

    @JavascriptInterface
    fun setImmersive(on: Boolean) {
        prefs.edit().putBoolean("immersive", on).apply()
        act.applyImmersive()
    }

    // ---------- media ----------
    private fun controller() = try {
        (act.getSystemService(Context.MEDIA_SESSION_SERVICE) as MediaSessionManager)
            .getActiveSessions(ComponentName(act, MediaListener::class.java)).firstOrNull()
    } catch (e: SecurityException) { null }

    /** {"perm":bool,"title","artist","app","playing"} */
    @JavascriptInterface
    fun media(): String {
        val o = JSONObject()
        val c = controller()
        o.put("perm", c != null || isListenerEnabled())
        if (c != null) {
            val m = c.metadata
            o.put("title", m?.getString(MediaMetadata.METADATA_KEY_TITLE) ?: "")
            o.put("artist", m?.getString(MediaMetadata.METADATA_KEY_ARTIST) ?: "")
            o.put("app", c.packageName)
            o.put("playing", c.playbackState?.state == PlaybackState.STATE_PLAYING)
        }
        return o.toString()
    }

    private fun isListenerEnabled() =
        Settings.Secure.getString(act.contentResolver, "enabled_notification_listeners")
            ?.contains(act.packageName) == true

    /** play | next | prev. Uses the session if we can see it, else a system media key (works without permission). */
    @JavascriptInterface
    fun mediaCmd(cmd: String) {
        val t = controller()?.transportControls
        if (t != null) when (cmd) {
            "next" -> t.skipToNext(); "prev" -> t.skipToPrevious()
            else -> if (controller()?.playbackState?.state == PlaybackState.STATE_PLAYING) t.pause() else t.play()
        } else {
            val code = when (cmd) {
                "next" -> KeyEvent.KEYCODE_MEDIA_NEXT; "prev" -> KeyEvent.KEYCODE_MEDIA_PREVIOUS
                else -> KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE
            }
            val am = act.getSystemService(Context.AUDIO_SERVICE) as AudioManager
            val now = SystemClock.uptimeMillis()
            am.dispatchMediaKeyEvent(KeyEvent(now, now, KeyEvent.ACTION_DOWN, code, 0))
            am.dispatchMediaKeyEvent(KeyEvent(now, now, KeyEvent.ACTION_UP, code, 0))
        }
    }

    // ---------- OBD ----------
    val obd = Obd(act)

    /** BLE adapters found by the last scan (BLE OBD readers are often not paired in Android settings). */
    private val found = java.util.concurrent.ConcurrentHashMap<String, String>()

    /** Paired devices + scanned BLE devices, likely OBD readers first: [{"n":name,"a":target}] */
    @SuppressLint("MissingPermission")
    @JavascriptInterface
    fun obdDevices(): String {
        val list = mutableListOf<Pair<String, String>>()
        try {
            android.bluetooth.BluetoothAdapter.getDefaultAdapter()?.bondedDevices
                ?.forEach { list += (it.name ?: it.address) to it.address }
        } catch (e: SecurityException) {}
        found.forEach { (addr, name) -> if (list.none { it.second == addr }) list += "$name (BLE)" to "ble:$addr" }
        val out = JSONArray()
        list.sortedBy { if (OBD_NAME.containsMatchIn(it.first)) 0 else 1 }
            .forEach { out.put(JSONObject().put("n", it.first).put("a", it.second)) }
        return out.toString()
    }

    /** Scans for BLE devices for 8 s; the UI re-reads obdDevices() afterwards. */
    @SuppressLint("MissingPermission")
    @JavascriptInterface
    fun obdScan(): Boolean {
        val sc = android.bluetooth.BluetoothAdapter.getDefaultAdapter()?.bluetoothLeScanner ?: return false
        val cb = object : android.bluetooth.le.ScanCallback() {
            override fun onScanResult(type: Int, r: android.bluetooth.le.ScanResult) {
                val n = try { r.device.name } catch (e: SecurityException) { null } ?: r.scanRecord?.deviceName ?: return
                found[r.device.address] = n
            }
        }
        return try {
            sc.startScan(cb)
            android.os.Handler(android.os.Looper.getMainLooper()).postDelayed({ try { sc.stopScan(cb) } catch (_: Exception) {} }, 8000)
            true
        } catch (e: Exception) { false }
    }

    @JavascriptInterface
    fun obdStatus(): String = JSONObject().put("s", obd.last.first).put("w", obd.last.second).toString()

    @JavascriptInterface
    fun obdLog(): String = obd.logText()

    @JavascriptInterface
    fun obdGet() = prefs.getString("obd", "") ?: ""

    @JavascriptInterface
    fun obdSet(target: String) {
        prefs.edit().putString("obd", target).apply()
        obd.start(target)
    }

    /** Use the saved adapter, or the first paired device whose name looks like an OBD reader; else ask the user. */
    fun startObd() {
        val saved = obdGet()
        if (saved.isNotEmpty()) return obd.start(saved)
        val guess = JSONArray(obdDevices()).let { if (it.length() > 0) it.getJSONObject(0) else null }
        if (guess != null && OBD_NAME.containsMatchIn(guess.getString("n"))) obdSet(guess.getString("a"))
        else obd.start("") // shows "choose a reader"
    }

    // ---------- GPS ----------
    private val lm = act.getSystemService(Context.LOCATION_SERVICE) as LocationManager

    @SuppressLint("MissingPermission")
    fun startGps() {
        if (Build.VERSION.SDK_INT >= 23 &&
            act.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED
        ) return
        try { lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000L, 0f, this) } catch (e: Exception) {}
    }

    fun stopGps() = lm.removeUpdates(this)

    override fun onLocationChanged(l: Location) {
        val kmh = if (l.hasSpeed()) l.speed * 3.6 else -1.0
        act.js("window.onLoc&&onLoc($kmh,${l.latitude},${l.longitude},${l.accuracy})")
    }

    @Deprecated("Needed on Android < 10")
    override fun onStatusChanged(p: String?, s: Int, b: Bundle?) {}
    override fun onProviderEnabled(p: String) {}
    override fun onProviderDisabled(p: String) {}
}
