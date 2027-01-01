package app.waffles;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import java.util.Locale;

/** Shows the game, which is stored inside the app, on the full screen. It works without internet. */
public class MainActivity extends Activity {
  /** A private address for the game's own files. Nothing is ever fetched from it: see shouldInterceptRequest. */
  private static final String HOME = "appassets.androidplatform.net";
  private WebView web;
  private PermissionRequest asking;
  private TextToSpeech voice;
  private boolean voiceReady;

  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    setVolumeControlStream(AudioManager.STREAM_MUSIC);
    if (Build.VERSION.SDK_INT >= 28) {
      try { // draw behind the camera cut-out
        WindowManager.LayoutParams p = getWindow().getAttributes();
        p.getClass().getField("layoutInDisplayCutoutMode").setInt(p, 1);
        getWindow().setAttributes(p);
      } catch (Exception ignored) { }
    }
    voice = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
      @Override public void onInit(int status) {
        if (status != TextToSpeech.SUCCESS) return;
        Locale mine = Locale.getDefault();
        voice.setLanguage("en".equals(mine.getLanguage()) ? mine : Locale.US);
        voiceReady = true;
      }
    });
    voice.setOnUtteranceProgressListener(new UtteranceProgressListener() {
      @Override public void onStart(String id) { tell("start"); }
      @Override public void onDone(String id) { tell("done"); }
      @Override public void onError(String id) { tell("done"); }
    });
    web = new WebView(this);
    web.setBackgroundColor(0xff3fa7a0);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.setVerticalScrollBarEnabled(false);
    web.setHorizontalScrollBarEnabled(false);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setSupportZoom(false);
    s.setTextZoom(100);
    web.addJavascriptInterface(new CatApp(), "CatApp");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (!HOME.equals(u.getHost())) return null;
        String p = u.getPath();
        if (p == null || p.length() < 2) p = "/index.html";
        try { return new WebResourceResponse(type(p), "utf-8", getAssets().open("www" + p)); }
        catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", null, null); }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return !HOME.equals(Uri.parse(url).getHost()); }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public void onPermissionRequest(final PermissionRequest r) {
        runOnUiThread(new Runnable() { @Override public void run() {
          boolean mic = false;
          for (String k : r.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(k)) mic = true;
          if (!mic || !HOME.equals(r.getOrigin().getHost())) { r.deny(); return; }
          if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { allow(r); return; }
          if (asking != null) asking.deny();
          asking = r;
          requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, 1);
        } });
      }
    });
    setContentView(web);
    fullScreen();
    web.loadUrl("https://" + HOME + "/index.html");
  }

  private static void allow(PermissionRequest r) { r.grant(new String[] { PermissionRequest.RESOURCE_AUDIO_CAPTURE }); }

  @Override public void onRequestPermissionsResult(int code, String[] names, int[] results) {
    if (asking == null) return;
    if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) allow(asking); else asking.deny();
    asking = null;
  }

  private static String type(String p) {
    return p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css" : p.endsWith(".png") ? "image/png" : "application/json";
  }

  private void tell(final String what) {
    runOnUiThread(new Runnable() { @Override public void run() { if (web != null) web.evaluateJavascript("window.catSaid&&catSaid('" + what + "')", null); } });
  }

  /** The few things the game asks of the phone. */
  private final class CatApp {
    @JavascriptInterface public void say(String text, float pitch, float rate) {
      if (!voiceReady) return;
      voice.setPitch(pitch);
      voice.setSpeechRate(rate);
      voice.speak(text, TextToSpeech.QUEUE_FLUSH, null, "cat");
    }
    @JavascriptInterface public void hush() { if (voiceReady) voice.stop(); }
    @JavascriptInterface public String repo() { return Config.REPO; }
    @JavascriptInterface public int version() {
      try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (PackageManager.NameNotFoundException e) { return 0; }
    }
    @JavascriptInterface public void open(String url) {
      if (!url.startsWith("https://github.com/" + Config.REPO + "/")) return;
      try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) { }
    }
  }

  private void fullScreen() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
        | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
  }

  @Override public void onWindowFocusChanged(boolean focus) { super.onWindowFocusChanged(focus); if (focus) fullScreen(); }
  @Override protected void onPause() { web.evaluateJavascript("window.goAway&&goAway()", null); web.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); web.evaluateJavascript("window.goOn&&goOn()", null); }
  @Override protected void onDestroy() { voice.shutdown(); WebView w = web; web = null; w.destroy(); super.onDestroy(); }

  @Override public void onBackPressed() {
    web.evaluateJavascript("!!(window.goBack&&goBack())", new ValueCallback<String>() {
      @Override public void onReceiveValue(String handled) { if (!"true".equals(handled)) finish(); }
    });
  }
}
