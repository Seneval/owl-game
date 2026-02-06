import { NextRequest, NextResponse } from 'next/server'
import { ensureDb, rowAs, type CardDeal } from '@/lib/db'
import { getCurrentNightDate, isValidPlayer } from '@/lib/utils'
import { getOrCreateNight } from '@/lib/game'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { player } = body

  if (!player || !isValidPlayer(player)) {
    return NextResponse.json({ error: 'Jugador invalido' }, { status: 400 })
  }

  const nightDate = getCurrentNightDate()
  if (!nightDate) {
    return NextResponse.json({ error: 'No hay noche activa' }, { status: 400 })
  }

  const night = await getOrCreateNight(nightDate)
  if (night.resolved) {
    return NextResponse.json({ error: 'Esta noche ya fue resuelta' }, { status: 400 })
  }

  const db = await ensureDb()
  const now = new Date()

  // Check toque de queda
  const hour = now.getHours()
  if (hour >= 23 || hour < 2) {
    const curfewResult = await db.execute({
      sql: "SELECT * FROM card_deals WHERE night_id = ? AND card_type = 'toque_de_queda' AND target_player = ? AND is_played = 1",
      args: [night.id, player],
    })
    if (curfewResult.rows.length > 0) {
      return NextResponse.json({
        error: 'Estas bajo Toque de Queda! No puedes owlear de 11pm a 2am.',
        curfew: true,
      }, { status: 403 })
    }
  }

  const owlTime = now.toISOString()
  await db.execute({
    sql: 'INSERT INTO owls (night_id, player, owl_time) VALUES (?, ?, ?)',
    args: [night.id, player, owlTime],
  })

  return NextResponse.json({
    success: true,
    owlTime,
    message: `OWL registrado a las ${now.toLocaleTimeString()}`,
  })
}
