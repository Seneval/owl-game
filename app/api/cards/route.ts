import { NextRequest, NextResponse } from 'next/server'
import { ensureDb, rowsAs, type CardDeal } from '@/lib/db'
import { getCurrentNightDate, isValidPlayer } from '@/lib/utils'
import { getOrCreateNight } from '@/lib/game'
import { getRandomCards, CARD_DEFINITIONS } from '@/lib/cards'

export async function GET(req: NextRequest) {
  const player = req.nextUrl.searchParams.get('player')

  if (!player || !isValidPlayer(player)) {
    return NextResponse.json({ error: 'Jugador invalido' }, { status: 400 })
  }

  const nightDate = getCurrentNightDate()
  if (!nightDate) {
    return NextResponse.json({ cards: [], message: 'No hay noche activa' })
  }

  const night = await getOrCreateNight(nightDate)
  const db = await ensureDb()

  let cardsResult = await db.execute({
    sql: 'SELECT * FROM card_deals WHERE night_id = ? AND player = ?',
    args: [night.id, player],
  })
  let cards = rowsAs<CardDeal>(cardsResult.rows)

  if (cards.length === 0) {
    const nightsResult = await db.execute({
      sql: 'SELECT COUNT(DISTINCT night_id) as cnt FROM card_deals WHERE player = ?',
      args: [player],
    })
    const nightsPlayed = (nightsResult.rows[0] as unknown as { cnt: number }).cnt

    const cardCount = Math.min(3, 1 + nightsPlayed)
    const randomCards = getRandomCards(cardCount)

    for (const cardType of randomCards) {
      const def = CARD_DEFINITIONS[cardType]
      await db.execute({
        sql: 'INSERT INTO card_deals (night_id, player, card_type, is_hidden) VALUES (?, ?, ?, ?)',
        args: [night.id, player, cardType, def.kind === 'hidden' ? 1 : 0],
      })
    }

    cardsResult = await db.execute({
      sql: 'SELECT * FROM card_deals WHERE night_id = ? AND player = ?',
      args: [night.id, player],
    })
    cards = rowsAs<CardDeal>(cardsResult.rows)
  }

  const enrichedCards = cards.map(card => ({
    ...card,
    definition: CARD_DEFINITIONS[card.card_type as keyof typeof CARD_DEFINITIONS],
  }))

  return NextResponse.json({ cards: enrichedCards })
}
