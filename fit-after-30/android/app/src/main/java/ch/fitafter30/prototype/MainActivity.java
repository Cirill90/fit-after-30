package ch.fitafter30.prototype;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.graphics.Color;
import android.os.Build;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceResponse;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import androidx.webkit.WebViewAssetLoader;
import android.widget.FrameLayout;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;
import org.json.JSONObject;
public class MainActivity extends Activity {
 private static final String AUTH_SCHEME="ch.fitafter30.app";
 private WebView web;
 private BillingBridge billing;
 private AdsBridge ads;
 private String pendingAuth;
 private boolean loaded;
 private static final String APP_ORIGIN="https://appassets.androidplatform.net";
 @Override public void onCreate(Bundle b){
  super.onCreate(b);
  // Die WebView ignoriert eigenes Padding. Deshalb nimmt ein Container die Abstände für
  // Statusleiste, Kameraaussparung, Navigationsleiste und Tastatur auf.
  FrameLayout root=new FrameLayout(this); root.setBackgroundColor(Color.rgb(247,248,252));
  web=new WebView(this); web.setBackgroundColor(Color.rgb(247,248,252));
  web.getSettings().setJavaScriptEnabled(true);web.getSettings().setDomStorageEnabled(true);
  // Lokale Dateien über eine HTTPS-Origin laden, damit Supabase-Anfragen im WebView erlaubt sind.
  web.getSettings().setAllowFileAccess(false);web.getSettings().setAllowContentAccess(false);
  final WebViewAssetLoader assets=new WebViewAssetLoader.Builder()
   .addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
  web.getSettings().setMediaPlaybackRequiresUserGesture(false);
  web.addJavascriptInterface(new Bridge(),"AndroidBridge");
  // Google Play Billing für Fit After 30 Plus
  billing=new BillingBridge(this,web);
  web.addJavascriptInterface(billing,"AndroidBilling");
  // Werbevideos für die kostenlose Version (Plus-Workout einmal freischalten)
  ads=new AdsBridge(this,web);
  web.addJavascriptInterface(ads,"AndroidAds");
  web.setWebChromeClient(new WebChromeClient());
  web.setWebViewClient(new WebViewClient(){
   @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r){return assets.shouldInterceptRequest(r.getUrl());}
   @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){return !r.getUrl().toString().startsWith(APP_ORIGIN+"/assets/");}
   @Override public void onPageFinished(WebView v,String url){loaded=true;deliverAuth();}
  });
  root.addView(web,new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT,FrameLayout.LayoutParams.MATCH_PARENT));
  setContentView(root);
  if(Build.VERSION.SDK_INT>=30){
   root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener(){ public WindowInsets onApplyWindowInsets(View v, WindowInsets insets){
    android.graphics.Insets i=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
    android.graphics.Insets ime=insets.getInsets(WindowInsets.Type.ime());
    v.setPadding(i.left,i.top,i.right,Math.max(i.bottom,ime.bottom));
    return WindowInsets.CONSUMED;}});
   root.requestApplyInsets();
  }
  // Ab Android 16 (targetSdk 36) wird onBackPressed nicht mehr aufgerufen
  if(Build.VERSION.SDK_INT>=33){getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT,new OnBackInvokedCallback(){public void onBackInvoked(){handleBack();}});}
  handleIntent(getIntent());
  web.loadUrl(APP_ORIGIN+"/assets/index.html");
  ads.start();
 }
 // Rückkehr aus dem Browser nach Google-Anmeldung oder E-Mail-Bestätigung
 @Override protected void onNewIntent(Intent intent){super.onNewIntent(intent);setIntent(intent);handleIntent(intent);}
 private void handleIntent(Intent intent){Uri u=intent==null?null:intent.getData();if(u!=null&&AUTH_SCHEME.equals(u.getScheme())){pendingAuth=u.toString();deliverAuth();}}
 private void deliverAuth(){if(!loaded||pendingAuth==null||web==null)return;String js="window.appAuthCallback&&window.appAuthCallback("+JSONObject.quote(pendingAuth)+")";pendingAuth=null;web.evaluateJavascript(js,null);}
 private class Bridge{
  @JavascriptInterface public void openExternal(final String url){
   if(url==null||!url.startsWith("https://"))return;
   runOnUiThread(new Runnable(){public void run(){try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(url)));}catch(Exception e){}}});
  }
 }
 private void handleBack(){web.evaluateJavascript("window.appBack ? window.appBack() : false",new android.webkit.ValueCallback<String>(){public void onReceiveValue(String r){if(!"true".equals(r))finish();}});}
 @Override public void onBackPressed(){handleBack();}
 @Override protected void onPause(){super.onPause();if(web!=null){web.evaluateJavascript("if(window.appPause){window.appPause();}",null);web.onPause();}}
 @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();if(billing!=null)billing.onResume();}
 @Override protected void onDestroy(){if(billing!=null){billing.end();billing=null;}if(web!=null){web.destroy();web=null;}super.onDestroy();}
}
