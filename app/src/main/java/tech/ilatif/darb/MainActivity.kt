package tech.ilatif.darb

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.view.View
import android.webkit.WebView
import android.webkit.WebViewClient

class MainActivity : Activity() {
    private lateinit var web: WebView
    private lateinit var bridge: Bridge

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        bridge = Bridge(this)
        web = WebView(this).apply {
            setBackgroundColor(Color.BLACK)
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            settings.textZoom = 100
            webViewClient = WebViewClient()
            isHapticFeedbackEnabled = true
            addJavascriptInterface(bridge, "Android")
            loadUrl("file:///android_asset/index.html")
        }
        setContentView(web)
        if (Build.VERSION.SDK_INT >= 23 &&
            checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED
        ) requestPermissions(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION), 1)
    }

    override fun onResume() {
        super.onResume()
        applyImmersive()
        bridge.startGps()
        js("window.onResumeApp&&onResumeApp()")
    }

    override fun onDestroy() {
        bridge.stopGps()
        super.onDestroy()
    }

    override fun onRequestPermissionsResult(code: Int, perms: Array<out String>, res: IntArray) {
        bridge.startGps()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) applyImmersive()
    }

    // Home button pressed while we're already on top: close any open panel.
    override fun onNewIntent(intent: Intent?) {
        super.onNewIntent(intent)
        js("window.onBack&&onBack()")
    }

    @Deprecated("Launcher never exits on back")
    override fun onBackPressed() = js("window.onBack&&onBack()")

    fun js(code: String) = runOnUiThread { web.evaluateJavascript(code, null) }

    @Suppress("DEPRECATION")
    fun applyImmersive() = runOnUiThread {
        window.decorView.systemUiVisibility = if (bridge.getImmersive())
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or View.SYSTEM_UI_FLAG_FULLSCREEN or
                View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
        else View.SYSTEM_UI_FLAG_VISIBLE
    }
}
