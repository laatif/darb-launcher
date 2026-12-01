package tech.ilatif.darb

import android.annotation.SuppressLint
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothSocket
import org.json.JSONObject
import java.io.Closeable
import java.io.InputStream
import java.io.OutputStream
import java.net.InetSocketAddress
import java.net.Socket
import java.util.UUID
import kotlin.concurrent.thread

/**
 * Talks to an ELM327 OBD-II adapter (Bluetooth or Wi-Fi) and pushes readings to the UI as onObd({...}).
 * target = Bluetooth MAC address, or "wifi" for the usual Wi-Fi adapter at 192.168.0.10:35000.
 */
class Obd(private val act: MainActivity) {
    private val spp = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB")
    @Volatile private var running = false
    @Volatile private var sock: Closeable? = null
    private lateinit var inp: InputStream
    private lateinit var out: OutputStream

    fun start(target: String) {
        stop()
        if (target.isEmpty()) return
        running = true
        thread(isDaemon = true) {
            while (running) {
                try {
                    status("connecting")
                    connect(target)
                    for (c in listOf("ATZ", "ATE0", "ATL0", "ATS0", "ATH0", "ATSP0")) cmd(c)
                    cmd("0100") // forces protocol search
                    status("on")
                    while (running) poll()
                } catch (e: Exception) {
                    close()
                    if (running) { status("off"); Thread.sleep(5000) } // adapter off / car off → retry
                }
            }
        }
    }

    fun stop() { running = false; close() }

    private fun close() { try { sock?.close() } catch (_: Exception) {}; sock = null }

    @SuppressLint("MissingPermission")
    private fun connect(target: String) {
        if (target == "wifi") {
            val s = Socket(); s.connect(InetSocketAddress("192.168.0.10", 35000), 4000); s.soTimeout = 4000
            sock = s; inp = s.getInputStream(); out = s.getOutputStream()
        } else {
            val bt = BluetoothAdapter.getDefaultAdapter() ?: throw IllegalStateException("no bluetooth")
            bt.cancelDiscovery()
            val dev = bt.getRemoteDevice(target)
            val s: BluetoothSocket = try {
                dev.createRfcommSocketToServiceRecord(spp).also { it.connect() }
            } catch (e: Exception) {
                dev.createInsecureRfcommSocketToServiceRecord(spp).also { it.connect() }
            }
            sock = s; inp = s.inputStream; out = s.outputStream
        }
    }

    /** Sends one command and returns the reply up to the '>' prompt, spaces removed. */
    private fun cmd(c: String): String {
        out.write("$c\r".toByteArray()); out.flush()
        val sb = StringBuilder()
        while (true) {
            val b = inp.read()
            if (b < 0) throw java.io.IOException("closed")
            if (b == '>'.code) break
            sb.append(b.toChar())
        }
        return sb.toString().replace(" ", "").replace("\r", "\n").trim()
    }

    /** Data bytes of a mode-01 reply, or null if the car doesn't support that PID. */
    private fun pid(p: String): IntArray? {
        val r = cmd("01$p").lines().firstOrNull { it.startsWith("41$p") } ?: return null
        val hex = r.substring(4)
        return IntArray(hex.length / 2) { hex.substring(it * 2, it * 2 + 2).toInt(16) }
    }

    private fun poll() {
        val o = JSONObject()
        pid("0C")?.let { o.put("rpm", (it[0] * 256 + it[1]) / 4) }
        pid("0D")?.let { o.put("speed", it[0]) }
        pid("05")?.let { o.put("coolant", it[0] - 40) }
        pid("11")?.let { o.put("throttle", it[0] * 100 / 255) }
        pid("04")?.let { o.put("load", it[0] * 100 / 255) }
        pid("0F")?.let { o.put("intake", it[0] - 40) }
        pid("2F")?.let { o.put("fuel", it[0] * 100 / 255) }
        cmd("ATRV").removeSuffix("V").toDoubleOrNull()?.let { o.put("volt", it) }
        act.js("window.onObd&&onObd($o)")
    }

    private fun status(s: String) = act.js("window.onObdStatus&&onObdStatus('$s')")
}
