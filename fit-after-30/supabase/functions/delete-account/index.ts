// Konto endgültig löschen (Pflicht bei Google Play für Apps mit Kontoerstellung).
// Aufruf aus der App: POST /functions/v1/delete-account mit Authorization: Bearer <Access-Token>
// Löscht Profilbilder und das Konto; Profil, Verlauf, Gewicht und Käufe fallen per ON DELETE CASCADE weg.
// Ein laufendes Google-Play-Abo wird dadurch NICHT gekündigt; die App muss darauf hinweisen.
import { admin, json as baseJson, userFrom } from '../_shared/play.ts'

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

  const { data: files } = await db.storage.from('avatars').list(user.id, { limit: 1000 })
  if (files?.length) await db.storage.from('avatars').remove(files.map((f) => user.id + '/' + f.name))

  const { error } = await db.auth.admin.deleteUser(user.id)
  if (error) { console.error('Löschen', error.message); return json({ error: 'Das Konto konnte nicht gelöscht werden' }, 500) }
  return json({ deleted: true })
})
