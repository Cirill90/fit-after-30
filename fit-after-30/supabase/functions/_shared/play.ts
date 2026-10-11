// Gemeinsamer Code: Supabase-Admin-Client, Google-Play-Developer-API und Speichern der Käufe.
// Benötigte Secrets (Supabase → Edge Functions → Secrets):
//   GOOGLE_PLAY_SERVICE_ACCOUNT  JSON-Schlüssel eines Google-Cloud-Dienstkontos mit Zugriff in der Play Console
//   PLAY_PACKAGE_NAME            App-ID, z. B. ch.fitafter30.prototype (Standard, falls leer)
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2'

export const PACKAGE = Deno.env.get('PLAY_PACKAGE_NAME') || 'ch.fitafter30.prototype'
export const SUBSCRIPTION_ID = 'plus'
export const LIFETIME_ID = 'plus_lifetime'

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

export function admin(): SupabaseClient {
  let key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
  try { key = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default || key } catch { /* Legacy-Schlüssel */ }
  return createClient(Deno.env.get('SUPABASE_URL')!, key, { auth: { persistSession: false } })
}

// Angemeldete Person aus dem Authorization-Header bestimmen
export async function userFrom(req: Request, db: SupabaseClient) {
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')
  if (!token) return null
  const { data, error } = await db.auth.getUser(token)
  return error ? null : data.user
}

// Gleicher Wert, den die App als obfuscatedAccountId an Google Play übergibt (SHA-256 der Konto-ID)
export async function accountHash(userId: string) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(userId)))
  return [...d].map((b) => b.toString(16).padStart(2, '0')).join('')
}

// ---------- Google OAuth mit Dienstkonto (JWT, RS256)
let cached: { token: string; until: number } | null = null
const b64url = (b: Uint8Array | string) =>
  btoa(typeof b === 'string' ? b : String.fromCharCode(...b)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')

export function playConfigured() { return !!Deno.env.get('GOOGLE_PLAY_SERVICE_ACCOUNT') }

async function googleToken(): Promise<string> {
  if (cached && cached.until > Date.now() + 60_000) return cached.token
  const sa = JSON.parse(Deno.env.get('GOOGLE_PLAY_SERVICE_ACCOUNT')!)
  const now = Math.floor(Date.now() / 1000)
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claim = b64url(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }))
  const pem = String(sa.private_key).replace(/-----[^-]+-----/g, '').replace(/\s+/g, '')
  const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), (c) => c.charCodeAt(0)), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign'])
  const sig = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${head}.${claim}`)))
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${claim}.${b64url(sig)}` }),
  })
  const j = await r.json()
  if (!r.ok) throw new Error('Google-Anmeldung fehlgeschlagen: ' + (j.error_description || j.error || r.status))
  cached = { token: j.access_token, until: Date.now() + (j.expires_in || 3600) * 1000 }
  return cached.token
}

const API = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/'
async function play(path: string, method = 'GET') {
  const r = await fetch(API + encodeURIComponent(PACKAGE) + path, { method, headers: { Authorization: 'Bearer ' + (await googleToken()) } })
  const text = await r.text()
  const body = text ? JSON.parse(text) : {}
  if (!r.ok) { const e = new Error(body?.error?.message || 'Google Play API ' + r.status) as Error & { status?: number }; e.status = r.status; throw e }
  return body
}

export type Purchase = {
  purchase_token: string; kind: 'subscription' | 'one_time'; product_id: string; base_plan_id: string | null
  order_id: string | null; state: string; entitles: boolean; expires_at: string | null; auto_renewing: boolean | null
  acknowledged: boolean; test_purchase: boolean; account_hash: string | null; linked_token: string | null; raw: unknown
}

// Kauf bei Google abfragen und vereinheitlichen
export async function fetchPurchase(kind: 'subscription' | 'one_time', token: string, productId: string): Promise<Purchase> {
  if (kind === 'subscription') {
    const s = await play('/purchases/subscriptionsv2/tokens/' + encodeURIComponent(token))
    const until = (x: any) => Date.parse(x?.expiryTime || '') || 0
    const line = (s.lineItems || []).slice().sort((a: any, b: any) => until(b) - until(a))[0] || {}
    const state = String(s.subscriptionState || 'UNKNOWN').replace('SUBSCRIPTION_STATE_', '')
    const expires = line.expiryTime || null
    const entitles = ['ACTIVE', 'IN_GRACE_PERIOD', 'CANCELED'].includes(state) && !!expires && Date.parse(expires) > Date.now()
    return {
      purchase_token: token, kind, product_id: line.productId || productId, base_plan_id: line.offerDetails?.basePlanId || null,
      order_id: s.latestOrderId || null, state, entitles, expires_at: expires, auto_renewing: line.autoRenewingPlan?.autoRenewEnabled ?? null,
      acknowledged: s.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED', test_purchase: !!s.testPurchase,
      account_hash: s.externalAccountIdentifiers?.obfuscatedExternalAccountId || null, linked_token: s.linkedPurchaseToken || null, raw: s,
    }
  }
  const p = await play(`/purchases/products/${encodeURIComponent(productId)}/tokens/${encodeURIComponent(token)}`)
  const state = ({ 0: 'PURCHASED', 1: 'CANCELED', 2: 'PENDING' } as Record<number, string>)[p.purchaseState] || 'UNKNOWN'
  return {
    purchase_token: token, kind, product_id: productId, base_plan_id: null, order_id: p.orderId || null, state,
    entitles: p.purchaseState === 0, expires_at: null, auto_renewing: null, acknowledged: p.acknowledgementState === 1,
    test_purchase: p.purchaseType === 0, account_hash: p.obfuscatedExternalAccountId || null, linked_token: null, raw: p,
  }
}

// Unbestätigte, gültige Käufe bestätigen (sonst erstattet Google nach 3 Tagen). Die App bestätigt ebenfalls; doppelt schadet nicht.
export async function acknowledge(p: Purchase) {
  if (p.acknowledged || !p.entitles) return
  const path = p.kind === 'subscription'
    ? `/purchases/subscriptions/${encodeURIComponent(p.product_id)}/tokens/${encodeURIComponent(p.purchase_token)}:acknowledge`
    : `/purchases/products/${encodeURIComponent(p.product_id)}/tokens/${encodeURIComponent(p.purchase_token)}:acknowledge`
  try { await play(path, 'POST'); p.acknowledged = true } catch (e) { console.warn('Bestätigung fehlgeschlagen', (e as Error).message) }
}

// Kauf speichern und Berechtigung des Kontos neu berechnen
export async function store(db: SupabaseClient, userId: string, p: Purchase) {
  const { account_hash: _h, linked_token, ...row } = p
  const { error } = await db.from('play_purchases').upsert({ ...row, user_id: userId }, { onConflict: 'purchase_token' })
  if (error) throw error
  // Bei Abo-Wechsel oder Wiederaufnahme ersetzt der neue Token den alten
  if (linked_token) await db.from('play_purchases').update({ entitles: false, state: 'REPLACED' }).eq('purchase_token', linked_token)
  const { error: e2 } = await db.rpc('refresh_entitlement', { p_user: userId })
  if (e2) throw e2
  const { data } = await db.from('entitlements').select('active, plan, expires_at').eq('user_id', userId).maybeSingle()
  return data || { active: false, plan: null, expires_at: null }
}
