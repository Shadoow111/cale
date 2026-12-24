package fr.permisclio;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.Locale;

/** Affiche l'appli embarquée dans l'APK. La page vient du dossier assets et n'a aucun accès réseau ; seule MiseAJour contacte GitHub. */
public class Principale extends Activity {
  static final String HOTE = "permis.invalid", ACCUEIL = "https://" + HOTE + "/index.html";
  private WebView web;
  private long retour;
  private TextToSpeech voix;
  private boolean prete;
  private String attente;
  private MiseAJour maj;

  @Override protected void onCreate(Bundle etat) {
    super.onCreate(etat);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    maj = new MiseAJour(this, o -> runOnUiThread(() -> web.evaluateJavascript("window.maj&&window.maj(" + o + ")", null)));
    ouvrir();
  }

  private static String type(String f) {
    if (f.endsWith(".html")) return "text/html";
    if (f.endsWith(".js")) return "text/javascript";
    if (f.endsWith(".css")) return "text/css";
    if (f.endsWith(".svg")) return "image/svg+xml";
    if (f.endsWith(".woff2")) return "font/woff2";
    if (f.endsWith(".json")) return "application/json";
    return "application/octet-stream";
  }

  private void ouvrir() {
    web = new WebView(this);
    web.setBackgroundColor(0xFFF2F4F7);
    web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setTextZoom(100);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        String f = r.getUrl().getPath();
        if (HOTE.equals(r.getUrl().getHost()) && f != null && f.length() > 1) {
          f = f.substring(1);
          try {
            String t = type(f);
            return new WebResourceResponse(t, t.startsWith("text/") || t.endsWith("xml") || t.endsWith("json") ? "utf-8" : null, getAssets().open("www/" + f));
          } catch (IOException e) { /* fichier absent : 404 ci-dessous */ }
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Absent", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (HOTE.equals(u.getHost())) return false;
        if ("https".equals(u.getScheme())) {
          try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); }
          catch (Exception e) { Toast.makeText(Principale.this, "Aucune appli pour ouvrir ce lien", Toast.LENGTH_SHORT).show(); }
        }
        return true;
      }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
        v.destroy();
        ouvrir();
        return true;
      }
    });
    web.addJavascriptInterface(new Pont(), "Android");
    setContentView(web);
    web.loadUrl(ACCUEIL);
  }

  @Override protected void onPause() { if (voix != null) voix.stop(); web.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); maj.reprendre(); }
  @Override protected void onDestroy() { if (voix != null) voix.shutdown(); maj.fermer(); web.destroy(); super.onDestroy(); }

  /** Appelé par la page : lecture à voix haute, couleur des barres, taille de texte choisie dans Android. */
  private final class Pont {
    @JavascriptInterface public void lire(String t) { runOnUiThread(() -> dire(t)); }
    @JavascriptInterface public int version() { return (int) maj.actuelle(); }
    @JavascriptInterface public void majChercher(boolean telecharger) { maj.chercher(telecharger); }
    @JavascriptInterface public void majInstaller() { maj.installer(); }
    @JavascriptInterface public void partager() {
      Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, "Calé, une appli Android gratuite pour réviser le permis sur une Clio en 3D : " + MiseAJour.BASE);
      runOnUiThread(() -> startActivity(Intent.createChooser(i, "Partager Calé")));
    }
    @JavascriptInterface public float echelle() { return getResources().getConfiguration().fontScale; }
    @JavascriptInterface public void theme(boolean sombre) {
      runOnUiThread(() -> {
        getWindow().setStatusBarColor(sombre ? 0xFF11161E : 0xFFF2F4F7);
        getWindow().setNavigationBarColor(sombre ? 0xFF1B222D : 0xFFFFFFFF);
        getWindow().getDecorView().setSystemUiVisibility(sombre ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
      });
    }
  }

  private void dire(String t) {
    if (t.isEmpty()) { attente = null; if (voix != null) voix.stop(); return; }
    attente = t;
    if (voix == null) {
      voix = new TextToSpeech(this, e -> runOnUiThread(() -> {
        prete = e == TextToSpeech.SUCCESS && voix.setLanguage(Locale.FRANCE) >= TextToSpeech.LANG_AVAILABLE;
        if (prete) parler();
        else { voix.shutdown(); voix = null; Toast.makeText(this, "Aucune voix française installée sur ce téléphone", Toast.LENGTH_LONG).show(); }
      }));
    } else if (prete) parler();
  }

  private void parler() { if (attente != null) voix.speak(attente, TextToSpeech.QUEUE_FLUSH, null, "fiche"); attente = null; }

  /** Le bouton retour ferme d'abord ce qui est ouvert dans l'appli, puis demande confirmation. */
  @SuppressWarnings("deprecation")
  @Override public void onBackPressed() {
    web.evaluateJavascript("!!(window.retour&&window.retour())", r -> {
      if ("true".equals(r)) return;
      long t = System.currentTimeMillis();
      if (t - retour < 2500) { finish(); return; }
      retour = t;
      Toast.makeText(this, "Encore une fois pour quitter", Toast.LENGTH_SHORT).show();
    });
  }
}
