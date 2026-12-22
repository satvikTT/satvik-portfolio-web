import { randomUUID, createHmac } from 'node:crypto'
import { inbox } from './store.mjs'

const limit = 24576
const reply = (status, data) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
const failure = (status, error) => reply(status, { error })
export function validate(x) {
  if (
    !x ||
    typeof x !== 'object' ||
    x.website ||
    !['name', 'email', 'message'].every((k) => typeof x[k] === 'string')
  )
    return null
  const name = x.name.trim(),
    email = x.email.trim().toLowerCase(),
    message = x.message.trim()
  if (!name || !message || name.length > 90 || email.length > 254 || message.length > 4000) return null
  if (/[\x00-\x1f\x7f]/.test(name + email) || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(message))
    return null
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) return null
  return { name, email, message }
}
async function readBody(req) {
  if (Number(req.headers.get('content-length')) > limit) throw new RangeError()
  const reader = req.body?.getReader()
  if (!reader) return null
  let total = 0
  const chunks = []
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.length
    if (total > limit) {
      await reader.cancel()
      throw new RangeError()
    }
    chunks.push(value)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}
export async function notify(db, id, env = process.env, send = fetch) {
  if (db.local || !env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) return false
  const row = await db.lock(id, Date.now())
  if (!row) return false
  const res = await send('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + env.RESEND_API_KEY,
      'Content-Type': 'application/json',
      'Idempotency-Key': 'portfolio/' + id,
    },
    signal: AbortSignal.timeout(5500),
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: [env.CONTACT_TO],
      reply_to: row.email,
      subject: 'Portfolio enquiry · ' + row.name,
      text: [
        'New message from the portfolio',
        '',
        row.name + ' <' + row.email + '>',
        '',
        row.message,
        '',
        'Reference: ' + id,
      ].join('\n'),
    }),
  })
  if (!res.ok || !(await res.json()).id) throw Error('Email not accepted')
  await db.accepted(id)
  return true
}
// Next can normalize a loopback URL internally. Compare with the public Host
// sent by the browser and reject cross-site requests before reading their body.
function allowedOrigin(req) {
  const site = req.headers.get('sec-fetch-site')
  if (site && !['same-origin', 'none'].includes(site)) return false
  const origin = req.headers.get('origin')
  if (!origin) return true
  try {
    const url = new URL(req.url)
    const host = (req.headers.get('host') || url.host).toLowerCase()
    const protocol = process.env.VERCEL ? 'https:' : url.protocol
    return origin === new URL(protocol + '//' + host).origin
  } catch {
    return false
  }
}
export async function submit(req, open = inbox, alerts = notify) {
  if (req.headers.get('content-type')?.split(';')[0].trim() !== 'application/json')
    return failure(415, 'Use the contact form to send a message.')
  if (!allowedOrigin(req)) return failure(403, 'Please reload this page and try again.')
  let data
  try {
    data = validate(await readBody(req))
  } catch (e) {
    if (e instanceof RangeError) return failure(413, 'Please shorten your message.')
  }
  if (!data) return failure(400, 'Please check your name, email address and message.')
  const id = randomUUID(),
    created = Date.now()
  const ip = process.env.VERCEL ? req.headers.get('x-real-ip') || 'unknown' : 'local'
  const period = Math.floor(created / 600000)
  const key = createHmac('sha256', process.env.DATABASE_URL || 'local')
    .update(period + '/' + ip)
    .digest('hex')
  let db
  try {
    db = open()
    const ok = await db.save({ ...data, id, created }, key, 'total/' + period, (period + 1) * 600000)
    if (!ok) return failure(429, 'Please wait ten minutes or contact me by email.')
  } catch {
    console.error('Portfolio inbox is unavailable. Check DATABASE_URL and database permissions.')
    return failure(503, 'The form is unavailable. Please email me directly.')
  }
  if (!db.local) {
    try {
      if (!(await alerts(db, id)))
        console.warn('Email notification queued. Check Resend configuration.')
    } catch {
      console.warn('Saved contact. Email notification pending.', id)
    }
  }
  return reply(201, { saved: true, local: db.local })
}
