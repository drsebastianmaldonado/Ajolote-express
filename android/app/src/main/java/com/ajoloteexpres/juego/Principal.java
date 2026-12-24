package com.ajoloteexpres.juego;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

/** Muestra el juego, que va entero adentro de la app. Lo único que usa internet es el modo online. */
public class Principal extends Activity {
  private static final String SITIO = "drsebastianmaldonado.github.io", BASE = "/Ajolote-express/";
  private static final Map<String, String> TIPOS = new HashMap<>();
  static {
    TIPOS.put("html", "text/html"); TIPOS.put("js", "text/javascript"); TIPOS.put("css", "text/css"); TIPOS.put("png", "image/png");
    TIPOS.put("jpg", "image/jpeg"); TIPOS.put("webp", "image/webp"); TIPOS.put("woff2", "font/woff2");
  }
  private WebView web;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) {
      WindowManager.LayoutParams p = getWindow().getAttributes();
      p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
      getWindow().setAttributes(p);
    }
    if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::atras);
    abrir();
  }

  private void abrir() {
    web = new WebView(this);
    web.setBackgroundColor(getColor(R.color.fondo));
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
    s.setTextZoom(100); s.setSupportZoom(false); s.setAllowFileAccess(false); s.setAllowContentAccess(false);
    web.addJavascriptInterface(new Puente(), "AppAndroid");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return archivo(r.getUrl()); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl(); if (propio(u) && !u.getPath().endsWith("privacidad.html")) return false;
        if ("https".equals(u.getScheme())) lanzar(new Intent(Intent.ACTION_VIEW, u)); // los links de afuera se abren en el navegador
        return true;
      }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { v.destroy(); if (v == web) abrir(); return true; } // el celular se quedó sin memoria
    });
    setContentView(web);
    web.loadUrl("https://" + SITIO + BASE + "index.html");
    completa();
  }

  private static boolean propio(Uri u) { return SITIO.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith(BASE); }

  /** La dirección es la del juego, pero cada archivo sale de la app: nada se baja del sitio. */
  private WebResourceResponse archivo(Uri u) {
    if (!SITIO.equals(u.getHost())) return null;
    String p = propio(u) ? u.getPath().substring(BASE.length()) : ""; if (propio(u) && p.isEmpty()) p = "index.html";
    String tipo = TIPOS.get(p.substring(p.lastIndexOf('.') + 1));
    if (tipo != null && !p.contains("..")) try {
      WebResourceResponse r = new WebResourceResponse(tipo, tipo.startsWith("text") ? "utf-8" : null, getAssets().open("juego/" + p));
      r.setResponseHeaders(Collections.singletonMap("Cache-Control", "no-store")); return r;
    } catch (IOException e) { /* no está */ }
    return new WebResourceResponse("text/plain", "utf-8", 404, "No encontrado", Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
  }

  private void lanzar(Intent i) { try { startActivity(i); } catch (RuntimeException e) { /* no hay con qué abrirlo */ } }

  /** Lo que el juego le puede pedir a Android. */
  private class Puente {
    @JavascriptInterface public void compartir(String texto) {
      if (texto == null || texto.length() > 1000) return;
      runOnUiThread(() -> lanzar(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, texto), null)));
    }
  }

  /** Botón atrás: primero decide el juego (pausar, cerrar la ventana…); en el menú, sale. */
  private void atras() { web.evaluateJavascript("window.appAtras ? appAtras() : false", r -> { if (!"true".equals(r)) moveTaskToBack(true); }); }
  /** En Android 12 o anterior; desde el 13 se usa el aviso registrado en onCreate. */
  @SuppressWarnings("deprecation") @android.annotation.SuppressLint("GestureBackNavigation") @Override public void onBackPressed() { atras(); }

  @SuppressWarnings("deprecation") private void completa() {
    if (Build.VERSION.SDK_INT >= 30) {
      getWindow().setDecorFitsSystemWindows(false);
      WindowInsetsController c = getWindow().getDecorView().getWindowInsetsController(); if (c == null) return;
      c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); c.hide(WindowInsets.Type.systemBars());
    } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) completa(); }
  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
