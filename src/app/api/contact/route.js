import { submit } from '../../../lib/contact.mjs'
export const runtime = 'nodejs'
export const maxDuration = 45
export async function POST(request) {
  return submit(request)
}
