package dev.braggio.truco;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Shows the hosted game full screen. */
public class MainActivity extends Activity {
    private static final String FIRST_PAGE = "file:///android_asset/index.html";
    private static final int RETRY_DELAY = 3_000;
    /** WebView keeps Back to itself, so the page gets it as LG's Back key. Gives false when the page handled it. */
    private static final String SEND_BACK =
        "document.dispatchEvent(new KeyboardEvent('keydown', { keyCode: 461, bubbles: true, cancelable: true }))";

    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Nobody touches the remote during a match.
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        webView = new WebView(this);
        webView.setBackgroundColor(Color.TRANSPARENT);
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) view.postDelayed(() -> view.loadUrl(FIRST_PAGE), RETRY_DELAY);
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onCloseWindow(WebView window) {
                finish();
            }
        });
        setContentView(webView);
        webView.requestFocus();
        webView.loadUrl(FIRST_PAGE);
    }

    @Override
    public void onBackPressed() {
        webView.evaluateJavascript(SEND_BACK, result -> {
            if (!"false".equals(result)) finish();
        });
    }

    @Override
    protected void onDestroy() {
        webView.destroy();
        super.onDestroy();
    }
}
