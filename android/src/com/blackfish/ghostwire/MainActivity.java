package com.blackfish.ghostwire;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.view.Display;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

public class MainActivity extends Activity {

    private static final String VIRTUAL_HOST = "ghostwire.local";
    private WebView webView;
    private Vibrator vibrator;
    private long lastBackPressMs = 0L;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = window.getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            window.setAttributes(lp);
        }
        window.setStatusBarColor(Color.parseColor("#05080F"));
        window.setNavigationBarColor(Color.parseColor("#05080F"));
        requestMaxRefreshRate(window);

        initVibrator();

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#05080F"));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);

        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setDatabaseEnabled(true);
        ws.setMediaPlaybackRequiresUserGesture(false);
        ws.setUseWideViewPort(true);
        ws.setLoadWithOverviewMode(true);
        ws.setBuiltInZoomControls(false);
        ws.setDisplayZoomControls(false);
        ws.setCacheMode(WebSettings.LOAD_DEFAULT);

        webView.addJavascriptInterface(new HapticsBridge(), "AndroidHaptics");
        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new OfflineAssetClient(getAssets()));

        setContentView(webView);
        applyImmersiveFullscreen();

        webView.loadUrl("https://" + VIRTUAL_HOST + "/index.html");
    }

    private void requestMaxRefreshRate(Window window) {
        try {
            Display display = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R)
                    ? getDisplay()
                    : getWindowManager().getDefaultDisplay();
            if (display == null) return;
            Display.Mode[] modes = display.getSupportedModes();
            Display.Mode best = null;
            for (Display.Mode m : modes) {
                if (best == null || m.getRefreshRate() > best.getRefreshRate()) {
                    best = m;
                }
            }
            if (best != null) {
                WindowManager.LayoutParams lp = window.getAttributes();
                lp.preferredDisplayModeId = best.getModeId();
                window.setAttributes(lp);
            }
        } catch (Throwable ignored) {
        }
    }

    private void applyImmersiveFullscreen() {
        Window window = getWindow();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false);
            WindowInsetsController ctrl = window.getInsetsController();
            if (ctrl != null) {
                ctrl.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                ctrl.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            @SuppressWarnings("deprecation")
            int flags = View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN;
            window.getDecorView().setSystemUiVisibility(flags);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) applyImmersiveFullscreen();
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (webView != null) webView.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
        applyImmersiveFullscreen();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript(
                "(function(){ if(window.ghostEngine && window.ghostEngine.view === 'op'){ window.ghostEngine.jackOut(true); return 'op'; } if(window.ghostEngine && window.ghostEngine.view === 'debrief'){ window.ghostEngine.showHub(); return 'debrief'; } return 'hub'; })()",
                val -> {
                    if (val != null && val.contains("hub")) {
                        long now = System.currentTimeMillis();
                        if (now - lastBackPressMs < 1800) {
                            finish();
                        } else {
                            lastBackPressMs = now;
                            Toast.makeText(MainActivity.this, "Press back again to jack out of GHOSTWIRE", Toast.LENGTH_SHORT).show();
                        }
                    }
                }
            );
            return;
        }
        super.onBackPressed();
    }

    private void initVibrator() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                VibratorManager vm = (VibratorManager) getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
                if (vm != null) vibrator = vm.getDefaultVibrator();
            } else {
                @SuppressWarnings("deprecation")
                Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                vibrator = v;
            }
        } catch (Throwable ignored) {
        }
    }

    // ── Native Android VibrationEffect Haptic Bridge ─────────────────────────
    public class HapticsBridge {
        @JavascriptInterface
        public void pulse(String pattern) {
            if (vibrator == null || !vibrator.hasVibrator()) return;
            try {
                VibrationEffect fx;
                switch (pattern == null ? "tap" : pattern) {
                    case "tap":
                        fx = VibrationEffect.createOneShot(12, 95);
                        break;
                    case "recon":
                        fx = VibrationEffect.createWaveform(
                            new long[]{0, 14, 30, 18},
                            new int[]{0, 120, 0, 165},
                            -1
                        );
                        break;
                    case "breach":
                        fx = VibrationEffect.createWaveform(
                            new long[]{0, 18, 26, 26, 22, 42},
                            new int[]{0, 130, 0, 185, 0, 240},
                            -1
                        );
                        break;
                    case "swarm":
                        fx = VibrationEffect.createWaveform(
                            new long[]{0, 12, 18, 12, 18, 22},
                            new int[]{0, 110, 0, 150, 0, 195},
                            -1
                        );
                        break;
                    case "emp":
                        fx = VibrationEffect.createWaveform(
                            new long[]{0, 58, 32, 88},
                            new int[]{0, 255, 0, 255},
                            -1
                        );
                        break;
                    case "canary":
                        fx = VibrationEffect.createWaveform(
                            new long[]{0, 65, 35, 65, 35, 95},
                            new int[]{0, 245, 0, 245, 0, 255},
                            -1
                        );
                        break;
                    case "trace":
                        fx = VibrationEffect.createWaveform(
                            new long[]{0, 40, 50, 55},
                            new int[]{0, 220, 0, 255},
                            -1
                        );
                        break;
                    case "heartbeat":
                        fx = VibrationEffect.createWaveform(
                            new long[]{0, 22, 42, 16},
                            new int[]{0, 145, 0, 95},
                            -1
                        );
                        break;
                    case "burn":
                        fx = VibrationEffect.createWaveform(
                            new long[]{0, 95, 28, 65},
                            new int[]{0, 255, 0, 230},
                            -1
                        );
                        break;
                    case "victory":
                        fx = VibrationEffect.createWaveform(
                            new long[]{0, 24, 36, 28, 36, 65},
                            new int[]{0, 140, 0, 190, 0, 255},
                            -1
                        );
                        break;
                    default:
                        fx = VibrationEffect.createOneShot(14, 110);
                        break;
                }
                vibrator.vibrate(fx);
            } catch (Throwable ignored) {
            }
        }
    }

    // ── Offline Virtual HTTPS Server with Byte-Range Streaming for MP3 Loops ─
    private static class OfflineAssetClient extends WebViewClient {
        private final AssetManager assets;

        OfflineAssetClient(AssetManager assets) {
            this.assets = assets;
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri == null || !VIRTUAL_HOST.equalsIgnoreCase(uri.getHost())) {
                return super.shouldInterceptRequest(view, request);
            }
            String path = uri.getPath();
            if (path == null || path.isEmpty() || "/".equals(path)) {
                path = "/index.html";
            }
            if (path.startsWith("/")) path = path.substring(1);
            String assetPath = "www/" + path;
            String mime = guessMime(path);

            try {
                byte[] allBytes = readAll(assets.open(assetPath));
                int total = allBytes.length;
                Map<String, String> headers = new HashMap<>();
                headers.put("Accept-Ranges", "bytes");
                headers.put("Access-Control-Allow-Origin", "*");

                Map<String, String> reqHeaders = request.getRequestHeaders();
                String range = reqHeaders != null ? (reqHeaders.get("Range") != null ? reqHeaders.get("Range") : reqHeaders.get("range")) : null;

                if (range != null && range.startsWith("bytes=")) {
                    String spec = range.substring(6).split(",")[0].trim();
                    String[] parts = spec.split("-", -1);
                    int start = parts[0].isEmpty() ? 0 : Integer.parseInt(parts[0]);
                    int end = (parts.length > 1 && !parts[1].isEmpty()) ? Integer.parseInt(parts[1]) : total - 1;
                    if (start < 0) start = 0;
                    if (end >= total) end = total - 1;
                    if (start <= end) {
                        int len = end - start + 1;
                        headers.put("Content-Range", "bytes " + start + "-" + end + "/" + total);
                        headers.put("Content-Length", String.valueOf(len));
                        return new WebResourceResponse(
                            mime,
                            isTextMime(mime) ? "UTF-8" : null,
                            206,
                            "Partial Content",
                            headers,
                            new ByteArrayInputStream(allBytes, start, len)
                        );
                    }
                }

                headers.put("Content-Length", String.valueOf(total));
                return new WebResourceResponse(
                    mime,
                    isTextMime(mime) ? "UTF-8" : null,
                    200,
                    "OK",
                    headers,
                    new ByteArrayInputStream(allBytes)
                );
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null,
                        new ByteArrayInputStream("Not Found".getBytes()));
            }
        }

        private static byte[] readAll(InputStream is) throws IOException {
            try (InputStream in = is; ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                byte[] buf = new byte[16384];
                int n;
                while ((n = in.read(buf)) != -1) out.write(buf, 0, n);
                return out.toByteArray();
            }
        }

        private static boolean isTextMime(String mime) {
            return mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json");
        }

        private static String guessMime(String path) {
            String p = path.toLowerCase();
            if (p.endsWith(".html")) return "text/html";
            if (p.endsWith(".css")) return "text/css";
            if (p.endsWith(".js")) return "application/javascript";
            if (p.endsWith(".json")) return "application/json";
            if (p.endsWith(".mp3")) return "audio/mpeg";
            if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
            if (p.endsWith(".png")) return "image/png";
            if (p.endsWith(".svg")) return "image/svg+xml";
            return "application/octet-stream";
        }
    }
}
