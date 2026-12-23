package com.enesodev.yoinkknight;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.Rect;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Oyunu uygulamanın içindeki dosyalardan açar. Ağ izni olmadığı için dışarıdan hiçbir şey yüklenemez. */
public class MainActivity extends Activity {
    // Gerçek bir site değil: rekorların saklandığı sabit adres. Değişirse oyuncuların rekorları kaybolur.
    private static final String ADRES = "https://appassets.androidplatform.net/";
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        FrameLayout kok = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(29, 33, 64));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true);
        WebSettings ayar = web.getSettings();
        ayar.setJavaScriptEnabled(true);
        ayar.setDomStorageEnabled(true);
        ayar.setAllowFileAccess(false);
        ayar.setAllowContentAccess(false);
        ayar.setTextZoom(100);
        web.setWebViewClient(new Istemci());
        kok.addView(web);
        // Çentik ve alt gezinme çubuğu oyunun üstüne gelmesin
        kok.setOnApplyWindowInsetsListener((v, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets i = insets.getInsets(WindowInsets.Type.displayCutout() | WindowInsets.Type.navigationBars());
                v.setPadding(i.left, i.top, i.right, i.bottom);
            } else if (Build.VERSION.SDK_INT >= 28 && insets.getDisplayCutout() != null) {
                android.view.DisplayCutout c = insets.getDisplayCutout();
                v.setPadding(c.getSafeInsetLeft(), c.getSafeInsetTop(), c.getSafeInsetRight(), c.getSafeInsetBottom());
            } else v.setPadding(0, 0, 0, 0);
            return insets;
        });
        // Kenardan başlayan yürüme hareketi "geri" sayılmasın (Android kenar başına 200 dp izin verir)
        if (Build.VERSION.SDK_INT >= 29) kok.addOnLayoutChangeListener((v, l, t, r, b, a1, a2, a3, a4) -> {
            float dp = getResources().getDisplayMetrics().density;
            int en = Math.round(32 * dp), alt = b - t - Math.round(100 * dp), ust = alt - Math.round(200 * dp), w = r - l;
            v.setSystemGestureExclusionRects(java.util.Arrays.asList(new Rect(0, ust, en, alt), new Rect(w - en, ust, w, alt)));
        });
        setContentView(kok);
        if (Build.VERSION.SDK_INT >= 33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::geri);
        web.loadUrl(ADRES + "index.html");
    }

    /** Oyundayken duraklatır, molada oyuna döner, menüde uygulamadan çıkar. */
    private void geri() {
        if ((ADRES + "privacy.html").equals(web.getUrl())) { web.loadUrl(ADRES + "index.html"); return; }
        web.evaluateJavascript("(()=>{const m=mode;if(m==='play')pause();else if(m==='pause')resume();return m})()",
                m -> { if (m == null || m.equals("null") || m.equals("\"menu\"")) finish(); });
    }

    // Android 12 ve öncesi. Yenilerde onCreate'teki geri çağrısı çalışır
    @SuppressLint("GestureBackNavigation")
    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() { geri(); }

    @SuppressWarnings("deprecation")
    private void tamEkran() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                // Alt çubuk da gizlenirse Android ilk turda oyunun üstüne uyarı kutusu açar
                c.hide(WindowInsets.Type.statusBars());
            }
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    @Override
    public void onWindowFocusChanged(boolean odak) { super.onWindowFocusChanged(odak); if (odak) tamEkran(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    @Override
    protected void onPause() {
        web.evaluateJavascript("pause()", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() { web.destroy(); super.onDestroy(); }

    private class Istemci extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            String url = r.getUrl().toString();
            try {
                if (url.equals(ADRES + "index.html")) return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html"));
                if (url.equals(ADRES + "privacy.html")) return new WebResourceResponse("text/html", "utf-8", getAssets().open("privacy.html"));
                if (url.equals(ADRES + "jersey15.ttf")) return new WebResourceResponse("font/ttf", null, getAssets().open("jersey15.ttf"));
            } catch (IOException e) { /* aşağıda 404 */ }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", null, new ByteArrayInputStream(new byte[0]));
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            // Yalnızca paketteki iki sayfa arasında gezilir
            String url = r.getUrl().toString();
            return !url.equals(ADRES + "index.html") && !url.equals(ADRES + "privacy.html");
        }

        /** Bellek yetmeyip sayfa süreci kapanırsa uygulama çökmesin, oyun yeniden açılsın. */
        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
    }
}
