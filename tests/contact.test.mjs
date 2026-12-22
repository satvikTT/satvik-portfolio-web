import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { submit, notify } from '../src/lib/contact.mjs'
import { localStore } from '../src/lib/store.mjs'

const message = {
  name: 'A. Example',
  email: 'Test@example.com',
  message: "Hello, I'd like to collaborate.",
}
function request(data, headers = {}) {
  return new Request('http://localhost:3000/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(data),
  })
}
test('reject invalid inputs before opening database', async () => {
  for (const data of [
    null,
    {},
    { ...message, website: 'bot' },
    { ...message, name: '  ' },
    { ...message, name: 'A\r\nB' },
    { ...message, email: 'bad' },
    { ...message, message: [] },
    { ...message, message: 'a'.repeat(4001) },
  ]) {
    assert.equal((await submit(request(data))).status, 400)
  }
  assert.equal((await submit(request({ ...message, message: 'x'.repeat(26000) }))).status, 413)
  assert.equal((await submit(request(message, { origin: 'https://example.org' }))).status, 403)
  assert.equal((await submit(request(message, { 'Content-Type': 'text/plain' }))).status, 415)
})
test('local messages persist between connections; sixth submission is limited', async () => {
  const directory = mkdtempSync(path.join(tmpdir(), 'satvik-test-'))
  let db = localStore(directory)
  const now = Date.now
  try {
    Date.now = () => 1800000010013
    for (let i = 0; i < 5; i++) {
      const response = await submit(request(message), () => db)
      assert.equal(response.status, 201)
      assert.deepEqual(await response.json(), { saved: true, local: true })
    }
    db.close()
    db = localStore(directory)
    assert.equal((await submit(request(message), () => db)).status, 429)
    assert.equal(db.list().length, 5)
    assert.equal(db.list()[0].message, message.message)
    assert.equal(db.list()[0].email, 'test@example.com')
  } finally {
    Date.now = now
    db.close()
    rmSync(directory, { recursive: true, force: true })
  }
})
test('never report success when the database fails', async () => {
  const result = await submit(request(message), () => {
    throw Error('test')
  })
  assert.equal(result.status, 503)
})
test('notification failures do not lose saved messages', async () => {
  const order = []
  const db = {
    local: false,
    save: () => {
      order.push('saved')
      return true
    },
  }
  const result = await submit(
    request(message),
    () => db,
    () => {
      order.push('notify')
      throw Error('mock provider unavailable')
    },
  )
  assert.deepEqual(order, ['saved', 'notify'])
  assert.equal(result.status, 201)
})
test('sends only to owner, sets reply-to and retry key, requires provider acknowledgement', async () => {
  let accepted = 0
  const config = {
    RESEND_API_KEY: 'test',
    CONTACT_FROM: 'me@example.com',
    CONTACT_TO: 'owner@example.com',
  }
  const db = { lock: () => message, accepted: () => accepted++ }
  assert.equal(await notify(db, '123', {}, null), false)
  await assert.rejects(notify(db, '123', config, async () => new Response('no', { status: 400 })))
  assert.equal(accepted, 0)
  await notify(db, '123', config, async (url, options) => {
    const data = JSON.parse(options.body)
    assert.deepEqual(data.to, [config.CONTACT_TO])
    assert.equal(data.reply_to, message.email)
    assert.equal(options.headers['Idempotency-Key'], 'portfolio/123')
    return Response.json({ id: 'mail-id' })
  })
  assert.equal(accepted, 1)
})

test('honor public host even if the dev server normalizes loopback internally', async () => {
  const db = { local: true, save: () => true }
  const headers = {
    host: '127.0.0.1:3000',
    origin: 'http://127.0.0.1:3000',
    'sec-fetch-site': 'same-origin',
  }
  assert.equal((await submit(request(message, headers), () => db)).status, 201)
  for (const bad of [
    { origin: 'http://localhost:3000' },
    { origin: 'http://127.0.0.1:3001' },
    { 'sec-fetch-site': 'cross-site' },
    { origin: 'null' },
  ]) {
    assert.equal((await submit(request(message, { ...headers, ...bad }), () => db)).status, 403)
  }
})
