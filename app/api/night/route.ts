import { NextRequest, NextResponse } from 'next/server'
import { ensureDb, rowsAs, type Owl, type CardDeal } from '@/lib/db'
import { getCurrentNightDate } from '@/lib/utils'
import { getOrCreateNight } from '@/lib/game'

export async function GET(req: NextRequest) {
  const player = req.nextUrl.searchParams.get('player')
  const nightDate = getCurrentNightDate()

  if (!nightDate) {
    return NextResponse.json({
      active: false,
      message: 'No hay noche activa. Vuelve despues de las 8PM.',
    })
  }

  const night = await getOrCreateNight(nightDate)
  const db = await ensureDb()

  const owlsResult = await db.execute({
    sql: `SELECT o.* FROM owls o
      INNER JOIN (
        SELECT player, MAX(id) as max_id FROM owls WHERE night_id = ? GROUP BY player
      ) latest ON o.id = latest.max_id`,
    args: [night.id],
  })
  const owls = rowsAs<Owl>(owlsResult.rows)

  const allOwlsResult = await db.execute({
    sql: 'SELECT * FROM owls WHERE night_id = ? ORDER BY owl_time ASC',
    args: [night.id],
  })
  const allOwls = rowsAs<Owl>(allOwlsResult.rows)

  const activeCardsResult = await db.execute({
    sql: 'SELECT * FROM card_deals WHERE night_id = ? AND is_played = 1 AND is_hidden = 0',
    args: [night.id],
  })
  const activeCards = rowsAs<CardDeal>(activeCardsResult.rows)

  const hiddenCardCounts: Record<string, number> = {}
  const hiddenResult = await db.execute({
    sql: `SELECT target_player, COUNT(*) as cnt FROM card_deals
      WHERE night_id = ? AND is_played = 1 AND is_hidden = 1 AND target_player IS NOT NULL
      GROUP BY target_player`,
    args: [night.id],
  })
  for (const row of hiddenResult.rows) {
    const r = row as unknown as { target_player: string; cnt: number }
    hiddenCardCounts[r.target_player] = r.cnt
  }

  const selfHiddenResult = await db.execute({
    sql: `SELECT player, COUNT(*) as cnt FROM card_deals
      WHERE night_id = ? AND is_played = 1 AND is_hidden = 1 AND target_player IS NULL
      GROUP BY player`,
    args: [night.id],
  })
  for (const row of selfHiddenResult.rows) {
    const r = row as unknown as { player: string; cnt: number }
    hiddenCardCounts[r.player] = (hiddenCardCounts[r.player] || 0) + r.cnt
  }

  const blackoutPlayers = new Set<string>()
  const blackoutResult = await db.execute({
    sql: "SELECT player FROM card_deals WHERE night_id = ? AND is_played = 1 AND card_type = 'blackout'",
    args: [night.id],
  })
  for (const row of blackoutResult.rows) {
    blackoutPlayers.add((row as unknown as { player: string }).player)
  }

  const owlData: Record<string, { time: string | null; hasOwl: boolean }> = {}
  for (const owl of owls) {
    const isBlackedOut = blackoutPlayers.has(owl.player) && owl.player !== player
    owlData[owl.player] = { time: isBlackedOut ? null : owl.owl_time, hasOwl: true }
  }

  const owlLog = allOwls.map(owl => ({
    player: owl.player,
    time: (blackoutPlayers.has(owl.player) && owl.player !== player) ? null : owl.owl_time,
    hidden: blackoutPlayers.has(owl.player) && owl.player !== player,
  }))

  return NextResponse.json({
    active: true,
    night: { id: night.id, date: night.date, resolved: night.resolved, winner: night.winner },
    owls: owlData,
    owlLog,
    activeCards,
    hiddenCardCounts,
  })
}
