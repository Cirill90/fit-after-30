// Echtzeit-Benachrichtigungen von Google Play (RTDN) über Google Cloud Pub/Sub (Push).
// Hält Abos aktuell: Verlängerung, Kündigung, Zahlungsproblem, Ablauf, Erstattung.
// Push-URL in Pub/Sub: https://<projekt>.supabase.co/functions/v1/play-notifications?token=<RTDN_SECRET>
// Secret: RTDN_SECRET (lange Zufallszeichenfolge). verify_jwt ist aus, geprüft wird das Secret.
import { admin, fetchPurchase, json, LIFETIME_ID, PACKAGE, playConfigured, store } from '../_shared/play.ts'

function sameSecret(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Nur POST' }, 405)
  if (!sameSecret(new URL(req.url).searchParams.get('token') || '', Deno.env.get('RTDN_SECRET') || '')) return json({ error: 'Nicht erlaubt' }, 403)

  let n: any
  try { n = JSON.parse(atob((await req.json()).message.data)) } catch { return json({ ok: true, ignored: 'unlesbar' }) }
  if (n.packageName && n.packageName !== PACKAGE) return json({ ok: true, ignored: 'andere App' })
  if (n.testNotification) return json({ ok: true, test: true })

  const db = admin()
  const token: string | undefined = n.subscriptionNotification?.purchaseToken || n.oneTimeProductNotification?.purchaseToken || n.voidedPurchaseNotification?.purchaseToken
  if (!token) return json({ ok: true, ignored: 'kein Token' })
  const { data: row } = await db.from('play_purchases').select('user_id, kind, product_id').eq('purchase_token', token).maybeSingle()
  // Noch nicht verknüpft: Die App meldet den Kauf beim nächsten Start über verify-play-purchase
  if (!row) return json({ ok: true, ignored: 'unbekannter Kauf' })

  try {
    if (n.voidedPurchaseNotification) {
      // Erstattet oder storniert: sofort sperren
      await db.from('play_purchases').update({ entitles: false, state: 'REFUNDED' }).eq('purchase_token', token)
      await db.rpc('refresh_entitlement', { p_user: row.user_id })
      return json({ ok: true })
    }
    if (!playConfigured()) return json({ error: 'nicht eingerichtet' }, 503)
    const p = await fetchPurchase(row.kind, token, row.product_id || (row.kind === 'one_time' ? LIFETIME_ID : 'plus'))
    await store(db, row.user_id, p)
    return json({ ok: true })
  } catch (e) {
    // 5xx: Pub/Sub versucht es später erneut
    console.error('RTDN', (e as Error).message)
    return json({ error: 'vorübergehend fehlgeschlagen' }, 500)
  }
})
