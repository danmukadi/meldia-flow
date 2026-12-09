import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

// Development only: saves and reads where the pieces on a design page were dragged to (see
// src/components/dev/DragLayout.tsx). It's a 404 in production. It only ever reads or writes
// dev-layout/<page>.json, takes only numbers for positions, and caps their size and count.

const DIR = path.join(process.cwd(), 'dev-layout')
const NAME = /^[a-z0-9-]{1,40}$/
const MAX_PIECES = 60
const MAX_OFFSET = 10000

const notFound = () => new Response('Not found', { status: 404 })
const fileFor = (page: string) => path.join(DIR, `${page}.json`)

type Positions = Record<string, { x: number; y: number }>

// keep only well-formed entries
function clean(input: unknown): Positions | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const entries = Object.entries(input as Record<string, unknown>)
  if (entries.length > MAX_PIECES) return null
  const out: Positions = {}
  for (const [id, value] of entries) {
    if (!NAME.test(id) || !value || typeof value !== 'object') return null
    const { x, y } = value as { x?: unknown; y?: unknown }
    if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y)) return null
    if (Math.abs(x) > MAX_OFFSET || Math.abs(y) > MAX_OFFSET) return null
    out[id] = { x: Math.round(x), y: Math.round(y) }
  }
  return out
}

export async function GET(request: Request) {
  if (process.env.NODE_ENV === 'production') return notFound()
  const page = new URL(request.url).searchParams.get('page') ?? ''
  if (!NAME.test(page)) return Response.json({ positions: {} })
  try {
    const positions = clean(JSON.parse(await readFile(fileFor(page), 'utf8')))
    return Response.json({ positions: positions ?? {} })
  } catch {
    return Response.json({ positions: {} }) // nothing saved yet
  }
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV === 'production') return notFound()
  if (!request.headers.get('content-type')?.includes('application/json')) return new Response('Bad request', { status: 400 })
  const text = await request.text()
  if (text.length > 20000) return new Response('Too large', { status: 413 })
  let body: { page?: unknown; positions?: unknown }
  try {
    body = JSON.parse(text)
  } catch {
    return new Response('Bad request', { status: 400 })
  }
  const positions = clean(body.positions)
  if (typeof body.page !== 'string' || !NAME.test(body.page) || !positions) return new Response('Bad request', { status: 400 })
  await mkdir(DIR, { recursive: true })
  await writeFile(fileFor(body.page), JSON.stringify(positions, null, 2) + '\n')
  return Response.json({ ok: true })
}
