import { inbox } from '../../../lib/store.mjs'
import { notify } from '../../../lib/contact.mjs'
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60
export async function GET(req) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== 'Bearer ' + secret)
    return new Response(null, { status: 401 })
  if (
    !process.env.DATABASE_URL ||
    !process.env.RESEND_API_KEY ||
    !process.env.CONTACT_TO ||
    !process.env.CONTACT_FROM
  )
    return new Response(null, { status: 503 })
  const db = inbox(),
    start = Date.now()
  let sent = 0,
    failed = 0
  for (const { id } of await db.queue(start)) {
    if (Date.now() - start > 31000) break
    try {
      if (await notify(db, id)) sent++
    } catch {
      failed++
    }
    await new Promise((r) => setTimeout(r, 550))
  }
  return Response.json({ sent, failed }, { headers: { 'Cache-Control': 'no-store' } })
}
