package ch.fitafter30.prototype;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.android.billingclient.api.AccountIdentifiers;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Google Play Billing für Fit After 30 Plus, als JavaScript-Brücke "AndroidBilling".
 *
 * Produkte in der Play Console:
 *   Abo "plus" mit den Basisplänen "monthly" (1 Monat) und "yearly" (1 Jahr, Angebot mit 7 Tagen gratis)
 *   Einmalkauf "plus_lifetime"
 *
 * Rückmeldungen gehen als JSON an window.onBillingUpdate: products, entitlement, cancelled, error.
 * "entitlement" enthält alle gültigen Käufe mit Token und Konto-Kennung; die Weboberfläche entscheidet
 * daraus (Abo nur mit Konto, Lifetime auch ohne) und lässt die Käufe über Supabase serverseitig prüfen.
 */
public final class BillingBridge implements PurchasesUpdatedListener {
    static final String SUB = "plus";
    static final String LIFETIME = "plus_lifetime";

    private final Activity activity;
    private final WebView web;
    private final BillingClient client;
    private volatile boolean ready;
    private volatile ProductDetails subDetails;
    private volatile ProductDetails lifetimeDetails;
    private String lastProducts;
    private String lastEntitlement;

    BillingBridge(Activity activity, WebView web) {
        this.activity = activity;
        this.web = web;
        client = BillingClient.newBuilder(activity)
                .setListener(this)
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .enableAutoServiceReconnection()
                .build();
        client.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult result) {
                ready = result.getResponseCode() == BillingClient.BillingResponseCode.OK;
                if (ready) {
                    queryProducts();
                    queryPurchases(true);
                }
            }
            @Override public void onBillingServiceDisconnected() { ready = false; }
        });
    }

    // ---- Aufrufe aus der Weboberfläche ----

    /** Kaufen ist möglich, sobald Google Play verbunden ist und mindestens ein Produkt eingerichtet ist. */
    @JavascriptInterface public boolean available() {
        return ready && (subDetails != null || lifetimeDetails != null);
    }

    /** Käufe neu abfragen. announce=true meldet das Ergebnis sichtbar (Käufe wiederherstellen). */
    @JavascriptInterface public void refresh(boolean announce) {
        if (lastProducts != null) send(lastProducts);
        if (ready) queryPurchases(!announce);
        else if (lastEntitlement != null) send(lastEntitlement);
    }

    @JavascriptInterface public void buy(final String plan) {
        activity.runOnUiThread(() -> launch(plan, null));
    }

    /** Kauf mit Konto: Google Play speichert die verschlüsselte Konto-Kennung am Kauf (für Abos Pflicht). */
    @JavascriptInterface public void buyFor(final String plan, final String userId) {
        final String account = accountId(userId);
        activity.runOnUiThread(() -> launch(plan, account.isEmpty() ? null : account));
    }

    /** SHA-256 der Supabase-Konto-ID als Hex; so wird keine personenbezogene ID an Google übergeben. */
    @JavascriptInterface public String accountId(String userId) {
        if (userId == null || userId.isEmpty()) return "";
        try {
            byte[] d = MessageDigest.getInstance("SHA-256").digest(userId.getBytes(StandardCharsets.UTF_8));
            StringBuilder b = new StringBuilder();
            for (byte x : d) b.append(String.format("%02x", x));
            return b.toString();
        } catch (Exception e) { return ""; }
    }

    @JavascriptInterface public void manage() {
        String url = "https://play.google.com/store/account/subscriptions?sku=" + SUB + "&package=" + activity.getPackageName();
        activity.runOnUiThread(() -> {
            try { activity.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) { }
        });
    }

    // ---- Lebenszyklus ----

    void onResume() { if (ready) queryPurchases(true); }

    void end() { client.endConnection(); }

    // ---- Kauf ----

    private void launch(String plan, String account) {
        BillingFlowParams.ProductDetailsParams params = null;
        if ("lifetime".equals(plan) && lifetimeDetails != null) {
            BillingFlowParams.ProductDetailsParams.Builder b = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(lifetimeDetails);
            List<ProductDetails.OneTimePurchaseOfferDetails> offers = lifetimeDetails.getOneTimePurchaseOfferDetailsList();
            if (offers != null && !offers.isEmpty()) b.setOfferToken(offers.get(0).getOfferToken());
            params = b.build();
        } else if (("monthly".equals(plan) || "yearly".equals(plan)) && subDetails != null) {
            ProductDetails.SubscriptionOfferDetails offer = offerFor(plan);
            if (offer != null) params = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(subDetails).setOfferToken(offer.getOfferToken()).build();
        }
        if (params == null) {
            sendError("Dieses Angebot ist in Google Play noch nicht eingerichtet.");
            return;
        }
        BillingFlowParams.Builder flow = BillingFlowParams.newBuilder().setProductDetailsParamsList(Collections.singletonList(params));
        if (account != null) flow.setObfuscatedAccountId(account);
        BillingResult r = client.launchBillingFlow(activity, flow.build());
        if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) sendError(message(r));
    }

    /** Angebot für einen Basisplan: ein Aktionsangebot (z. B. Gratiswoche) hat Vorrang, sonst der Basisplan selbst.
     *  Google Play liefert nur Angebote, für die das Konto berechtigt ist. */
    private ProductDetails.SubscriptionOfferDetails offerFor(String basePlan) {
        List<ProductDetails.SubscriptionOfferDetails> offers = subDetails.getSubscriptionOfferDetails();
        if (offers == null) return null;
        ProductDetails.SubscriptionOfferDetails base = null;
        for (ProductDetails.SubscriptionOfferDetails o : offers) {
            if (!basePlan.equals(o.getBasePlanId())) continue;
            if (o.getOfferId() != null) return o;
            base = o;
        }
        return base;
    }

    @Override public void onPurchasesUpdated(BillingResult result, List<Purchase> purchases) {
        int code = result.getResponseCode();
        if (code == BillingClient.BillingResponseCode.OK || code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
            queryPurchases(false);
        } else if (code == BillingClient.BillingResponseCode.USER_CANCELED) {
            send(json("cancelled"));
        } else {
            sendError(message(result));
        }
    }

    // ---- Abfragen ----

    private void queryProducts() {
        client.queryProductDetailsAsync(productQuery(SUB, BillingClient.ProductType.SUBS), (r, res) -> {
            List<ProductDetails> list = res.getProductDetailsList();
            subDetails = list == null || list.isEmpty() ? null : list.get(0);
            client.queryProductDetailsAsync(productQuery(LIFETIME, BillingClient.ProductType.INAPP), (r2, res2) -> {
                List<ProductDetails> list2 = res2.getProductDetailsList();
                lifetimeDetails = list2 == null || list2.isEmpty() ? null : list2.get(0);
                sendProducts();
            });
        });
    }

    private static QueryProductDetailsParams productQuery(String id, String type) {
        return QueryProductDetailsParams.newBuilder().setProductList(Collections.singletonList(
                QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(type).build())).build();
    }

    /** Aktuelle Käufe beider Produktarten zusammenführen und den Plus-Status melden. */
    private void queryPurchases(final boolean quiet) {
        final List<Purchase> all = new ArrayList<>();
        client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.SUBS).build(), (r, subs) -> {
            if (r.getResponseCode() == BillingClient.BillingResponseCode.OK && subs != null) all.addAll(subs);
            client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(), (r2, inapp) -> {
                if (r2.getResponseCode() == BillingClient.BillingResponseCode.OK && inapp != null) all.addAll(inapp);
                // Bei Verbindungsfehlern keinen Status melden, damit ein bestehendes Plus nicht fälschlich verschwindet
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK && r2.getResponseCode() != BillingClient.BillingResponseCode.OK) return;
                handlePurchases(all, quiet);
            });
        });
    }

    private void handlePurchases(List<Purchase> purchases, boolean quiet) {
        boolean active = false, pending = false;
        String plan = null;
        JSONArray list = new JSONArray();
        for (Purchase p : purchases) {
            boolean lifetime = p.getProducts().contains(LIFETIME);
            if (!lifetime && !p.getProducts().contains(SUB)) continue;
            if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) { pending = true; continue; }
            if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED || p.isSuspended()) continue;
            active = true;
            plan = lifetime ? "lifetime" : (plan == null ? "subscription" : plan);
            // Nicht bestätigte Käufe erstattet Google Play nach drei Tagen automatisch
            if (!p.isAcknowledged()) {
                client.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), ack -> { });
            }
            AccountIdentifiers ids = p.getAccountIdentifiers();
            try {
                list.put(new JSONObject().put("product", lifetime ? LIFETIME : SUB).put("token", p.getPurchaseToken())
                        .put("account", ids == null || ids.getObfuscatedAccountId() == null ? "" : ids.getObfuscatedAccountId()));
            } catch (JSONException ignored) { }
        }
        try {
            JSONObject o = new JSONObject().put("type", "entitlement").put("active", active).put("pending", pending).put("restore", quiet).put("purchases", list);
            if (plan != null) o.put("plan", plan);
            lastEntitlement = o.toString();
            send(lastEntitlement);
        } catch (JSONException ignored) { }
    }

    private void sendProducts() {
        try {
            JSONObject products = new JSONObject();
            if (subDetails != null) {
                for (String plan : new String[]{"monthly", "yearly"}) {
                    ProductDetails.SubscriptionOfferDetails offer = offerFor(plan);
                    if (offer == null) continue;
                    List<ProductDetails.PricingPhase> phases = offer.getPricingPhases().getPricingPhaseList();
                    ProductDetails.PricingPhase recurring = phases.get(phases.size() - 1);
                    boolean trial = false;
                    for (ProductDetails.PricingPhase ph : phases) if (ph.getPriceAmountMicros() == 0) trial = true;
                    products.put(plan, new JSONObject().put("price", recurring.getFormattedPrice()).put("trial", trial));
                }
            }
            if (lifetimeDetails != null) {
                ProductDetails.OneTimePurchaseOfferDetails once = lifetimeDetails.getOneTimePurchaseOfferDetails();
                if (once != null) products.put("lifetime", new JSONObject().put("price", once.getFormattedPrice()));
            }
            lastProducts = new JSONObject().put("type", "products").put("products", products).toString();
            send(lastProducts);
        } catch (JSONException ignored) { }
    }

    // ---- Meldungen an die Weboberfläche ----

    private static String message(BillingResult r) {
        switch (r.getResponseCode()) {
            case BillingClient.BillingResponseCode.BILLING_UNAVAILABLE: return "Google Play Billing ist auf diesem Gerät nicht verfügbar.";
            case BillingClient.BillingResponseCode.SERVICE_UNAVAILABLE:
            case BillingClient.BillingResponseCode.NETWORK_ERROR:
            case BillingClient.BillingResponseCode.SERVICE_DISCONNECTED: return "Keine Verbindung zu Google Play. Bitte versuche es erneut.";
            case BillingClient.BillingResponseCode.ITEM_UNAVAILABLE: return "Dieses Angebot ist gerade nicht verfügbar.";
            case BillingClient.BillingResponseCode.DEVELOPER_ERROR: return "Das Angebot ist in Google Play noch nicht eingerichtet.";
            default: return "Der Kauf konnte nicht abgeschlossen werden (Code " + r.getResponseCode() + ").";
        }
    }

    private static String json(String type) { return "{\"type\":\"" + type + "\"}"; }

    private void sendError(String message) {
        try { send(new JSONObject().put("type", "error").put("message", message).toString()); } catch (JSONException ignored) { }
    }

    private void send(final String json) {
        activity.runOnUiThread(() -> {
            if (activity.isFinishing() || activity.isDestroyed()) return;
            web.evaluateJavascript("window.onBillingUpdate&&window.onBillingUpdate(" + JSONObject.quote(json) + ")", null);
        });
    }
}
