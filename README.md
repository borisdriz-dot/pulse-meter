# Pulse Meter

Experimental camera-based pulse meter. Not a medical device.

## Offline PWA (v2)

1. Open https://borisdriz-dot.github.io/pulse-meter/ in Safari while online.
2. Wait for **Offline ready • PWA v2**.
3. Tap Share, then Add to Home Screen; enable Open as Web App.
4. Open the installed app once while online, wait for offline readiness, and grant camera access when prompted.
5. Verify opening, measurement and CSV export with network connectivity disabled.

The app caches only its own HTML, script, manifest and icons. Camera readings are processed locally. Exported CSVs are saved only when requested by the user. Safari or iOS may request camera access again or remove cached site data; reconnect to restore the cache if needed.

The compact interface keeps BPM, flashlight, Start/Stop, live optical contact, waveform and camera preview. Detailed signal metrics, camera labels, flashlight status, thresholds and sample data are available in the optional diagnostic CSV (schema 3, with added summary fields). The v3 signal processing, contact detection and acceptance thresholds are unchanged from commit `9aefb48c988a30d437a70add778ee61d31fd9013`. The offline wrapper is separate from the measurement algorithm.
