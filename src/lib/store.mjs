import { neon } from '@neondatabase/serverless'
import fs from 'node:fs'
import path from 'node:path'

/** Two private stores with the same interface. SQLite is never opened on Vercel. */
export const schema = [
  `CREATE TABLE IF NOT EXISTS portfolio_messages (
   id TEXT PRIMARY KEY, created BIGINT NOT NULL, name TEXT NOT NULL,
   email TEXT NOT NULL, message TEXT NOT NULL,
   notification TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, last_try BIGINT NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS portfolio_limits (
   bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires BIGINT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS portfolio_pending ON portfolio_messages(notification,created)`,
]
export const hit = `INSERT INTO portfolio_limits (bucket,hits,expires) VALUES ($1,1,$2)
 ON CONFLICT (bucket) DO UPDATE SET hits=portfolio_limits.hits+1 RETURNING hits`
export const insert = `INSERT INTO portfolio_messages (id,created,name,email,message,notification)
 SELECT $1,$2,$3,$4,$5,'pending'
 WHERE (SELECT hits FROM portfolio_limits WHERE bucket=$6)<=5
 AND (SELECT hits FROM portfolio_limits WHERE bucket=$7)<=80 RETURNING id`
export const claim = `UPDATE portfolio_messages SET last_try=$1,attempts=attempts+1
 WHERE id=$2 AND notification='pending' AND last_try<$3 AND attempts<6
 RETURNING id,name,email,message`
export const pending = `SELECT id FROM portfolio_messages WHERE notification='pending'
 AND attempts<6 AND last_try<$1 ORDER BY created LIMIT 12`
export const mark = `UPDATE portfolio_messages SET notification='accepted' WHERE id=$1`
export function postgresStore(connection) {
  const sql = neon(connection)
  const query = (text, args = []) =>
    sql.query(text, args, { fetchOptions: { signal: AbortSignal.timeout(8500) } })
  let init
  async function ready() {
    init ??= sql
      .transaction(
        schema.map((s) => sql.query(s)),
        { fetchOptions: { signal: AbortSignal.timeout(8500) } },
      )
      .catch((e) => {
        init = null
        throw e
      })
    await init
  }
  return {
    local: false,
    async save({ id, created, name, email, message }, bucket, globalKey, expires) {
      await ready()
      const rows = await sql.transaction(
        [
          sql.query(hit, [globalKey, expires]),
          sql.query(hit, [bucket, expires]),
          sql.query(insert, [id, created, name, email, message, bucket, globalKey]),
        ],
        { fetchOptions: { signal: AbortSignal.timeout(8500) } },
      )
      return rows[2].length > 0
    },
    async lock(id, time) {
      await ready()
      return (await query(claim, [time, id, time - 120000]))[0]
    },
    async accepted(id) {
      await query(mark, [id])
    },
    async queue(time) {
      await ready()
      await query('DELETE FROM portfolio_limits WHERE expires<$1', [time])
      return query(pending, [time - 120000])
    },
  }
}
export function localStore(directory = path.join(process.cwd(), '.data')) {
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 })
  const { DatabaseSync } = process.getBuiltinModule('node:sqlite')
  const db = new DatabaseSync(path.join(directory, 'inbox.sqlite'))
  db.exec('PRAGMA busy_timeout=3000')
  schema.forEach((s) => db.exec(s))
  const counter = db.prepare(
    'INSERT INTO portfolio_limits VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits',
  )
  return {
    local: true,
    save({ id, created, name, email, message }, bucket, globalKey, expires) {
      db.exec('BEGIN IMMEDIATE')
      try {
        db.prepare('DELETE FROM portfolio_limits WHERE expires < ?').run(created)
        const ok = counter.get(bucket, expires).hits <= 5 && counter.get(globalKey, expires).hits <= 80
        if (ok)
          db.prepare(
            "INSERT INTO portfolio_messages(id,created,name,email,message,notification) VALUES(?,?,?,?,?,'local')",
          ).run(id, created, name, email, message)
        db.exec('COMMIT')
        return ok
      } catch (e) {
        db.exec('ROLLBACK')
        throw e
      }
    },
    list() {
      return db.prepare('SELECT * FROM portfolio_messages ORDER BY created DESC').all()
    },
    close() {
      db.close()
    },
  }
}
let store
export function inbox() {
  if (store) return store
  if (process.env.DATABASE_URL) store = postgresStore(process.env.DATABASE_URL)
  else if (
    !process.env.VERCEL &&
    (process.env.NODE_ENV === 'development' || process.env.LOCAL_INBOX === '1')
  )
    store = localStore()
  else throw Error('Set DATABASE_URL before deploying the contact form.')
  return store
}
