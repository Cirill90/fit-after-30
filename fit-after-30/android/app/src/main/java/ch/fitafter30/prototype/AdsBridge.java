package ch.fitafter30.prototype;

import android.app.Activity;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Werbevideos mit Belohnung (AdMob Rewarded) als JavaScript-Brücke "AndroidAds".
 * Kostenlose Nutzer können damit ein Plus-Workout einmal für heute freischalten.
 *
 * Ablauf: Einwilligung über die User Messaging Platform (DSGVO/DSG) einholen, danach das SDK starten und ein Video
 * vorladen. Rückmeldungen gehen als JSON an window.onAdUpdate: reward, closed, error.
 * App-ID und Anzeigenblock kommen aus build.gradle.kts (Standard: offizielle Test-IDs von Google).
 */
public final class AdsBridge {
    private final Activity activity;
    private final WebView web;
    private final String unitId;
    private final boolean testIds;
    private final AtomicBoolean started = new AtomicBoolean(false);
    private volatile boolean canRequest;
    private volatile boolean loading;
    private volatile RewardedAd ad;

    AdsBridge(Activity activity, WebView web) {
        this.activity = activity;
        this.web = web;
        this.unitId = activity.getString(R.string.admob_rewarded_id);
        this.testIds = activity.getString(R.string.admob_app_id).startsWith("ca-app-pub-3940256099942544");
    }

    /** Einwilligung abfragen (zeigt bei Bedarf das Google-Formular) und danach das SDK starten. */
    void start() {
        ConsentInformation consent = UserMessagingPlatform.getConsentInformation(activity);
        consent.requestConsentInfoUpdate(activity, new ConsentRequestParameters.Builder().build(),
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(activity, formError -> afterConsent(consent)),
                requestError -> afterConsent(consent));
        // Bereits früher erteilte Einwilligung: sofort starten
        if (consent.canRequestAds()) afterConsent(consent);
    }

    private void afterConsent(ConsentInformation consent) {
        // Mit Googles Test-IDs gibt es kein Einwilligungsformular; dann trotzdem Testvideos laden
        canRequest = consent.canRequestAds() || testIds;
        if (!canRequest || !started.compareAndSet(false, true)) return;
        new Thread(() -> {
            MobileAds.initialize(activity, status -> { });
            activity.runOnUiThread(this::loadAd);
        }).start();
    }

    // ---- Aufrufe aus der Weboberfläche ----

    @JavascriptInterface public boolean available() { return ad != null; }

    @JavascriptInterface public void load() { activity.runOnUiThread(this::loadAd); }

    @JavascriptInterface public void show() {
        activity.runOnUiThread(() -> {
            RewardedAd current = ad;
            if (current == null) { sendError("Gerade ist kein Video verfügbar. Bitte versuche es gleich noch einmal."); loadAd(); return; }
            ad = null;
            final boolean[] earned = {false};
            current.setFullScreenContentCallback(new FullScreenContentCallback() {
                @Override public void onAdDismissedFullScreenContent() {
                    send(earned[0] ? "{\"type\":\"reward\"}" : "{\"type\":\"closed\"}");
                    loadAd();
                }
                @Override public void onAdFailedToShowFullScreenContent(AdError error) {
                    sendError("Das Video konnte nicht abgespielt werden.");
                    loadAd();
                }
            });
            // Die Belohnung wird erst nach dem Schliessen gemeldet, damit die App im Vordergrund weitermacht
            current.show(activity, reward -> earned[0] = true);
        });
    }

    private void loadAd() {
        if (!canRequest || loading || ad != null || activity.isFinishing() || activity.isDestroyed()) return;
        loading = true;
        RewardedAd.load(activity, unitId, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override public void onAdLoaded(RewardedAd loaded) { ad = loaded; loading = false; }
            @Override public void onAdFailedToLoad(LoadAdError error) { ad = null; loading = false; }
        });
    }

    private void sendError(String message) {
        try { send(new JSONObject().put("type", "error").put("message", message).toString()); } catch (JSONException ignored) { }
    }

    private void send(final String json) {
        activity.runOnUiThread(() -> {
            if (activity.isFinishing() || activity.isDestroyed()) return;
            web.evaluateJavascript("window.onAdUpdate&&window.onAdUpdate(" + JSONObject.quote(json) + ")", null);
        });
    }
}
