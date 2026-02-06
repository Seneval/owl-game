import { NextResponse } from 'next/server'
import { ensureDb, rowsAs, type Night, type CardDeal } from '@/lib/db'
import { getTotalScores } from '@/lib/game'
import { CARD_DEFINITIONS, type CardType } from '@/lib/cards'

export async function GET() {
  const db = await ensureDb()

  const nightsResult = await db.execute({
    sql: 'SELECT * FROM nights ORDER BY date DESC LIMIT 30',
    args: [],
  })
  const nights = rowsAs<Night>(nightsResult.rows)

  const nightDetails = []
  for (const night of nights) {
    const cardsResult = await db.execute({
      sql: 'SELECT * FROM card_deals WHERE night_id = ? AND is_played = 1 ORDER BY played_at ASC',
      args: [night.id],
    })
    const playedCards = rowsAs<CardDeal>(cardsResult.rows)

    const enrichedCards = playedCards.map(card => ({
      ...card,
      definition: CARD_DEFINITIONS[card.card_type as CardType],
    }))

    const scoresResult = await db.execute({
      sql: 'SELECT player, points FROM scores WHERE night_id = ?',
      args: [night.id],
    })
    const nightScores = scoresResult.rows as unknown as { player: string; points: number }[]

    nightDetails.push({
      ...night,
      cards: enrichedCards,
      scores: nightScores,
    })
  }

  const totalScores = await getTotalScores()

  return NextResponse.json({
    nights: nightDetails,
    totalScores,
  })
}
