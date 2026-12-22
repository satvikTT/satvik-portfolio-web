import { localStore } from '../src/lib/store.mjs'
const db = localStore()
const rows = db.list()
console.log('Local contact inbox — ' + rows.length + ' messages')
for (const { name, email, message, created } of rows)
  console.log(JSON.stringify({ date: new Date(created).toISOString(), name, email, message }, null, 2))
db.close()
