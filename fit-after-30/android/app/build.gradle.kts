plugins {
    id("com.android.application")
}

// Signatur: Für Play-Uploads eigenen Upload-Schlüssel über Gradle-Eigenschaften oder Umgebungsvariablen angeben
// (FA30_KEYSTORE, FA30_KEYSTORE_PASSWORD, FA30_KEY_ALIAS, FA30_KEY_PASSWORD). Ohne Angabe wird der bisherige
// Prototyp-Schlüssel aus ../../.build verwendet, damit Updates über bestehende Installationen möglich bleiben.
fun secret(name: String): String? = (findProperty(name) as String?) ?: System.getenv(name)

android {
    namespace = "ch.fitafter30.prototype"
    compileSdk = 36

    defaultConfig {
        applicationId = "ch.fitafter30.app"
        minSdk = 26
        targetSdk = 36
        versionCode = 78
        versionName = "0.95"
        // AdMob: ohne Angabe die offiziellen Test-IDs von Google (Testvideos, keine Einnahmen).
        // Für den Store eigene IDs über FA30_ADMOB_APP_ID und FA30_ADMOB_REWARDED_ID setzen.
        resValue("string", "admob_app_id", secret("FA30_ADMOB_APP_ID") ?: "ca-app-pub-3940256099942544~3347511713")
        resValue("string", "admob_rewarded_id", secret("FA30_ADMOB_REWARDED_ID") ?: "ca-app-pub-3940256099942544/5224354917")
    }

    signingConfigs {
        create("app") {
            val upload = secret("FA30_KEYSTORE")
            if (upload != null) {
                storeFile = file(upload)
                storePassword = secret("FA30_KEYSTORE_PASSWORD")
                keyAlias = secret("FA30_KEY_ALIAS")
                keyPassword = secret("FA30_KEY_PASSWORD")
            } else {
                storeFile = rootProject.file("../.build/prototype.keystore")
                storePassword = "android"
                keyAlias = "prototype"
                keyPassword = "android"
            }
        }
    }

    buildTypes {
        release {
            // Keine Verkleinerung: die JavaScript-Brücken werden per Reflexion aufgerufen
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("app")
        }
    }

    // Für die AdMob-IDs aus resValue (siehe defaultConfig)
    buildFeatures {
        resValues = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    // Die Weboberfläche liegt ausserhalb des Android-Projekts und wird unverändert als Assets eingebunden
    sourceSets {
        getByName("main") {
            assets.directories.add("../../web")
        }
    }
}

dependencies {
    implementation("com.android.billingclient:billing:9.1.0")
    implementation("androidx.webkit:webkit:1.16.0")
    implementation("com.google.android.gms:play-services-ads:25.5.0")
    implementation("com.google.android.ump:user-messaging-platform:4.0.0")
}
