package tech.ilatif.darb

import android.annotation.SuppressLint
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothGatt
import android.bluetooth.BluetoothGattCallback
import android.bluetooth.BluetoothGattCharacteristic
import android.bluetooth.BluetoothGattDescriptor
import android.bluetooth.BluetoothProfile
import android.bluetooth.BluetoothSocket
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.io.Closeable
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.net.InetSocketAddress
import java.net.Socket
import java.util.UUID
import java.util.concurrent.CountDownLatch
import java.util.concurrent.LinkedBlockingQueue
import java.util.concurrent.TimeUnit
import kotlin.concurrent.thread

/**
 * Talks to an ELM327 OBD-II adapter and pushes readings to the UI as onObd({...}).
 * target = Bluetooth address (classic, falls back to BLE), "ble:<address>" for a BLE-only adapter,
 * or "wifi" for the usual Wi-Fi adapter at 192.168.0.10:35000.
 */
class Obd(private val act: MainActivity) {
    private val spp = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB")
    private val cccd = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb")
    @Volatile private var running = false
    @Volatile private var sock: Closeable? = null
    @Volatile private var deadline = 0L
    @Volatile private var timedOut = false
    @Volatile private var generation = 0
    private lateinit var inp: InputStream
    private lateinit var out: OutputStream

    fun start(target: String) {
        stop()
        if (target.isEmpty()) return status("pick", "")
        running = true
        val gen = ++generation
        val alive = { running && gen == generation }
        thread(isDaemon = true) { // watchdog
            while (alive()) {
                Thread.sleep(500)
                if (deadline > 0 && System.currentTimeMillis() > deadline) { timedOut = true; deadline = 0; close() }
            }
        }
        thread(isDaemon = true) {
            while (alive()) {
                try {
                    status("connecting", target); log("connecting to $target")
                    deadline = System.currentTimeMillis() + 20000; timedOut = false
                    connect(target)
                    deadline = 0
                    log("socket open, sending ATZ")
                    log("ATZ → " + cmd("ATZ").replace("\n", " ").take(40))
                    for (c in listOf("ATE0", "ATL0", "ATS0", "ATH0", "ATSP0")) cmd(c)
                    log("0100 → " + cmd("0100").replace("\n", " ").take(40)) // forces protocol search
                    status("on", ""); log("connected ✓")
                    while (alive()) poll()
                } catch (e: Exception) {
                    close(); deadline = 0
                    val why = if (timedOut) "no reply from the reader (wrong device, or another app is using it)" else e.message ?: e.javaClass.simpleName
                    log("failed: $why")
                    if (alive()) { status("off", why); Thread.sleep(5000) }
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
            sock = s; inp = s.getInputStream(); out = s.getOutputStream(); return
        }
        val bt = BluetoothAdapter.getDefaultAdapter() ?: throw IOException("no bluetooth")
        if (!bt.isEnabled) throw IOException("bluetooth is off")
        bt.cancelDiscovery()
        val dev = bt.getRemoteDevice(target.removePrefix("ble:"))
        val types = mapOf(1 to "classic", 2 to "BLE", 3 to "dual")
        log("device: ${dev.name ?: "?"}  type=${types[dev.type] ?: "unknown"}  paired=${dev.bondState == BluetoothDevice.BOND_BONDED}")
        if (target.startsWith("ble:") || dev.type == BluetoothDevice.DEVICE_TYPE_LE) { log("BLE connect…"); return connectBle(dev) }
        val ways = listOf<Pair<String, () -> BluetoothSocket>>(
            "secure" to { dev.createRfcommSocketToServiceRecord(spp) },
            "insecure" to { dev.createInsecureRfcommSocketToServiceRecord(spp) },
            "channel 1" to { dev.javaClass.getMethod("createRfcommSocket", Int::class.java).invoke(dev, 1) as BluetoothSocket },
            "insecure channel 1" to { dev.javaClass.getMethod("createInsecureRfcommSocket", Int::class.java).invoke(dev, 1) as BluetoothSocket }
        )
        var err: Exception? = null
        for ((name, make) in ways) {
            try {
                log("RFCOMM $name…")
                Thread.sleep(600) // let the Bluetooth stack settle between attempts (helps cheap ELM327 clones)
                val s = make(); sock = s
                deadline = System.currentTimeMillis() + 15000
                s.connect()
                inp = s.inputStream; out = s.outputStream; return
            } catch (e: Exception) { log("  $name: ${e.message}"); err = e; close(); if (timedOut) timedOut = false }
        }
        if (dev.type == BluetoothDevice.DEVICE_TYPE_DUAL || dev.type == BluetoothDevice.DEVICE_TYPE_UNKNOWN) { log("BLE connect…"); return connectBle(dev) }
        throw err ?: IOException("could not connect")
    }

    /** BLE ELM327 clones: one service with a notify characteristic (replies) and a write characteristic (commands). */
    @Suppress("DEPRECATION")
    @SuppressLint("MissingPermission")
    private fun connectBle(dev: BluetoothDevice) {
        val rx = LinkedBlockingQueue<ByteArray>()
        val ready = CountDownLatch(1)
        var tx: BluetoothGattCharacteristic? = null
        val cb = object : BluetoothGattCallback() {
            override fun onConnectionStateChange(g: BluetoothGatt, status: Int, state: Int) {
                if (state == BluetoothProfile.STATE_CONNECTED) g.discoverServices()
                else { rx.offer(ByteArray(0)); ready.countDown() }
            }
            override fun onServicesDiscovered(g: BluetoothGatt, status: Int) {
                for (s in g.services) {
                    if (s.uuid.toString().startsWith("0000180")) continue // generic access/info services
                    val n = s.characteristics.firstOrNull { it.properties and BluetoothGattCharacteristic.PROPERTY_NOTIFY != 0 }
                    val w = s.characteristics.firstOrNull {
                        it.properties and (BluetoothGattCharacteristic.PROPERTY_WRITE or BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE) != 0
                    }
                    if (n != null && w != null) {
                        g.setCharacteristicNotification(n, true)
                        n.getDescriptor(cccd)?.let { d -> d.value = BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE; g.writeDescriptor(d) }
                        tx = w; break
                    }
                }
                ready.countDown()
            }
            override fun onCharacteristicChanged(g: BluetoothGatt, c: BluetoothGattCharacteristic) { rx.offer(c.value) }
        }
        val gatt = dev.connectGatt(act, false, cb, BluetoothDevice.TRANSPORT_LE)
        sock = Closeable { gatt.disconnect(); gatt.close() }
        if (!ready.await(12, TimeUnit.SECONDS)) throw IOException("BLE: no answer")
        val w = tx ?: throw IOException("BLE: not an OBD reader")
        Thread.sleep(400) // let the notification subscription settle
        inp = object : InputStream() {
            var buf = ByteArray(0); var i = 0
            override fun read(): Int {
                while (i >= buf.size) {
                    buf = rx.poll(5, TimeUnit.SECONDS) ?: throw IOException("BLE: timeout")
                    if (buf.isEmpty()) throw IOException("BLE: disconnected")
                    i = 0
                }
                return buf[i++].toInt() and 0xff
            }
        }
        out = object : OutputStream() {
            val pending = ByteArrayOutputStream()
            override fun write(b: Int) = pending.write(b)
            override fun flush() {
                w.value = pending.toByteArray(); pending.reset()
                w.writeType = if (w.properties and BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE != 0)
                    BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE else BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT
                gatt.writeCharacteristic(w); Thread.sleep(40)
            }
        }
    }

    /** Sends one command and returns the reply up to the '>' prompt, spaces removed. */
    private fun cmd(c: String): String {
        deadline = System.currentTimeMillis() + if (c == "0100" || c == "ATZ") 15000 else 6000
        out.write("$c\r".toByteArray()); out.flush()
        val sb = StringBuilder()
        while (true) {
            val b = inp.read()
            if (b < 0) throw IOException("closed")
            if (b == '>'.code) { deadline = 0; break }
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

    @Volatile var last: Pair<String, String> = "pick" to ""
    private val logLines = java.util.ArrayDeque<String>()
    fun log(m: String) = synchronized(logLines) {
        logLines.addLast(java.text.SimpleDateFormat("HH:mm:ss", java.util.Locale.US).format(java.util.Date()) + "  " + m)
        while (logLines.size > 14) logLines.removeFirst()
    }
    fun logText() = synchronized(logLines) { logLines.joinToString("\n") }

    private fun status(s: String, why: String) =
        last.let { last = s to why }.let { act.js("window.onObdStatus&&onObdStatus('$s',${JSONObject.quote(why)})") }
}
