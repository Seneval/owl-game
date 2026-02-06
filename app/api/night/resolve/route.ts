import { NextRequest, NextResponse } from 'next/server'
import { ensureDb, rowAs, type Night } from '@/lib/db'
import { resolveNight } from '@/lib/game'

export async function POST(req: NextRequest) {
  const db = await ensureDb()

  let body: { nightId?: number } = {}
  try {
    body = await req.json()
  } catch {
    // empty body is fine
  }

  let night: Night | undefined

  if (body.nightId) {
    const result = await db.execute({
      sql: 'SELECT * FROM nights WHERE id = ? AND resolved = 0',
      args: [body.nightId],
    })
    night = rowAs<Night>(result.rows[0])
  }

  if (!night) {
    const result = await db.execute({
      sql: 'SELECT * FROM nights WHERE resolved = 0 ORDER BY date DESC LIMIT 1',
      args: [],
    })
    night = rowAs<Night>(result.rows[0])
  }

  if (!night) {
    return NextResponse.json({ error: 'No hay noche pendiente para resolver' }, { status: 400 })
  }

  const result = await resolveNight(night.id)

  return NextResponse.json({
    success: true,
    nightId: night.id,
    date: night.date,
    ...result,
  })
}
