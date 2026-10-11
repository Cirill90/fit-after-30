// Prüft einen Google-Play-Kauf serverseitig und verknüpft ihn mit dem angemeldeten Konto.
// Aufruf aus der App: POST /functions/v1/verify-play-purchase
//   Header: Authorization: Bearer <Access-Token>, apikey: <Publishable Key>
//   Body:   { "purchaseToken": "...", "productId": "plus" | "plus_lifetime" }
// Antwort: { active, plan, expires_at } oder { error }
import { accountHash, acknowledge, admin, fetchPurchase, json as baseJson, LIFETIME_ID, playConfigured, store, SUBSCRIPTION_ID, userFrom } from '../_shared/play.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (body: unknown, status = 200) => {
  const response = baseJson(body, status)
  for (const [key, value] of Object.entries(corsHeaders)) response.headers.set(key, value)
  return response
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Nur POST' }, 405)
  const db = admin()
  const user = await userFrom(req, db)
  if (!user) return json({ error: 'Nicht angemeldet' }, 401)
  let body: { purchaseToken?: string; productId?: string }
  try { body = await req.json() } catch { return json({ error: 'Ungültige Anfrage' }, 400) }
  const token = String(body.purchaseToken || '')
  const productId = String(body.productId || '')
  if (!token || token.length > 1000 || ![SUBSCRIPTION_ID, LIFETIME_ID].includes(productId)) return json({ error: 'Ungültiger Kauf' }, 400)
  if (!playConfigured()) return json({ error: 'Die Kaufprüfung ist noch nicht eingerichtet' }, 503)

  // Ein Kauf gehört genau einem Konto
  const { data: existing } = await db.from('play_purchases').select('user_id').eq('purchase_token', token).maybeSingle()
  if (existing && existing.user_id !== user.id) return json({ error: 'Dieser Kauf ist bereits mit einem anderen Konto verknüpft' }, 409)

  let purchase
  try { purchase = await fetchPurchase(productId === LIFETIME_ID ? 'one_time' : 'subscription', token, productId) }
  catch (e) {
    const status = (e as { status?: number }).status
    if (status === 400 || status === 404 || status === 410) return json({ error: 'Google Play kennt diesen Kauf nicht' }, 404)
    console.error('Play-Abfrage', (e as Error).message)
    return json({ error: 'Google Play ist gerade nicht erreichbar' }, 502)
  }
  // Hat die App beim Kauf eine Konto-Kennung mitgegeben, muss sie zu diesem Konto passen
  if (purchase.account_hash && purchase.account_hash !== (await accountHash(user.id))) return json({ error: 'Dieser Kauf gehört zu einem anderen Konto' }, 409)

  await acknowledge(purchase)
  try { return json(await store(db, user.id, purchase)) }
  catch (e) { console.error('Speichern', (e as Error).message); return json({ error: 'Speichern fehlgeschlagen' }, 500) }
})
