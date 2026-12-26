package com.advanturesofediseu.game;

import android.app.Activity;
import android.app.AlertDialog;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedDispatcher;
import java.io.IOException;

// Keep this origin and the manifest's package ID stable across upgrades.
// The renderer can request only bundled assets. There is no native JS bridge.
public final class GameActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START = "https://" + HOST + "/game/index.html";
    private WebView game;

    private static String localPath(Uri uri) {
        if (!"https".equals(uri.getScheme()) || !HOST.equals(uri.getAuthority())) return null;
        String path = uri.getPath();
        if (path == null || !path.startsWith("/game/") || path.contains("..") ||
                path.indexOf('\\') >= 0 || path.indexOf('\0') >= 0) return null;
        return path.substring(1);
    }

    private class LocalContent extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            String path = localPath(req.getUrl());
            return !("game/index.html".equals(path) || "game/siege.html".equals(path));
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            String path = localPath(req.getUrl());
            if (path != null && "GET".equals(req.getMethod())) {
                try {
                    String range = req.getRequestHeaders().get("Range");
                    if (range == null) range = req.getRequestHeaders().get("range");
                    LocalAsset file = LocalAsset.open(getAssets().open(path), path, range);
                    return new WebResourceResponse(file.mime, file.encoding, file.status,
                            file.reason, file.headers, file.stream);
                } catch (IOException ignored) {
                    // Missing assets must not fall through to a network request.
                }
            }
            return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",null,null);
        }

        @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail details) {
            game = null;
            setContentView(new View(GameActivity.this));
            view.destroy();
            if (!isFinishing()) new AlertDialog.Builder(GameActivity.this)
                .setTitle("Adventures of Ediseu")
                .setMessage("The game window closed. Reopen the game to continue from a save.")
                .setPositiveButton("Reopen", (d, w) -> recreate())
                .setNegativeButton("Exit", (d, w) -> finish()).setCancelable(false).show();
            return true;
        }
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        game = new WebView(this);
        game.setBackgroundColor(Color.BLACK);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setTextZoom(100);
        game.setVerticalScrollBarEnabled(false);
        game.setHorizontalScrollBarEnabled(false);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setWebChromeClient(new WebChromeClient());
        game.setWebViewClient(new LocalContent());
        setContentView(game);
        if (Build.VERSION.SDK_INT >= 33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::gameBack);
        game.loadUrl(START);
    }

    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (!focus) return;
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                controller.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
                View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override public void onBackPressed() { gameBack(); }

    private void gameBack() {
        if (game == null) { finish(); return; }
        game.evaluateJavascript("(function(){"
            + "const d=document.querySelector('dialog[open]');"
            + "if(d){if(d.dispatchEvent(new Event('cancel',{cancelable:true}))&&d.open)d.close();return true}"
            + "if(typeof mode==='undefined'||mode==='title')return false;"
            + "document.body.dispatchEvent(new KeyboardEvent('keydown',"
            + "{code:'Escape',key:'Escape',bubbles:true,cancelable:true}));return true})()",
            handled -> { if (!"true".equals(handled)) moveTaskToBack(true); });
    }

    @Override protected void onPause() {
        if (game != null) {
            game.evaluateJavascript("if(typeof mode!=='undefined'&&mode==='play'){"
                + "if(typeof checkpoint==='function')checkpoint();menu('pause')}", null);
            game.onPause();
        }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (game != null) game.onResume();
    }

    @Override protected void onDestroy() {
        if (game != null) {
            setContentView(new View(this));
            game.destroy();
            game = null;
        }
        super.onDestroy();
    }
}
