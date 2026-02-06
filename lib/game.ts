import { ensureDb, rowAs, rowsAs, type Night, type Owl, type CardDeal } from './db'
import { minutesBefore7AM, PLAYERS } from './utils'
import type { CardType } from './cards'

interface OwlWithAdjustedTime extends Owl {
  adjustedMinutes: number
  originalMinutes: number
}

interface ResolutionResult {
  winner: string | null
  scores: Record<string, number>
  cardEffects: string[]
  owlResults: Record<string, { time: string; minutes: number; adjustedMinutes: number; valid: boolean }>
}

export async function resolveNight(nightId: number): Promise<ResolutionResult> {
  const db = await ensureDb()
  const nightResult = await db.execute({ sql: 'SELECT * FROM nights WHERE id = ?', args: [nightId] })
  const night = rowAs<Night>(nightResult.rows[0])
  if (!night || night.resolved) {
    return { winner: null, scores: {}, cardEffects: [], owlResults: {} }
  }

  const owls = await getLatestOwls(nightId)
  const playedResult = await db.execute({
    sql: 'SELECT * FROM card_deals WHERE night_id = ? AND is_played = 1 ORDER BY played_at ASC',
    args: [nightId],
  })
  const playedCards = rowsAs<CardDeal>(playedResult.rows)

  const hiddenCards = playedCards.filter(c => c.is_hidden === 1)
  const cardEffects: string[] = []

  const owlData: Record<string, OwlWithAdjustedTime> = {}
  for (const owl of owls) {
    const mins = minutesBefore7AM(owl.owl_time)
    owlData[owl.player] = { ...owl, originalMinutes: mins, adjustedMinutes: mins }
  }

  // Phase 0: Eclipse
  const eclipsePlayers: Set<string> = new Set()
  for (const card of hiddenCards) {
    if (card.card_type === 'eclipse') eclipsePlayers.add(card.player)
  }

  const nullifiedCardIds: Set<number> = new Set()

  if (eclipsePlayers.size > 0) {
    for (const eclipsePlayer of eclipsePlayers) {
      cardEffects.push(`Eclipse de ${eclipsePlayer}: anula todas las cartas ocultas de los demas!`)
      for (const card of hiddenCards) {
        if (card.player !== eclipsePlayer) nullifiedCardIds.add(card.id)
      }
    }
  }

  for (const card of playedCards) {
    if (card.card_type === 'luna_llena' && card.target_player) {
      cardEffects.push(`Luna Llena de ${card.player}: revela y anula las ocultas de ${card.target_player}!`)
      for (const hc of hiddenCards) {
        if (hc.player === card.target_player) nullifiedCardIds.add(hc.id)
      }
    }
  }

  for (const card of playedCards) {
    if (card.card_type === 'aullido' && card.target_player) {
      const targetHidden = hiddenCards.filter(hc => hc.player === card.target_player && !nullifiedCardIds.has(hc.id))
      if (targetHidden.length > 0) {
        const nullified = targetHidden[Math.floor(Math.random() * targetHidden.length)]
        nullifiedCardIds.add(nullified.id)
        cardEffects.push(`Aullido de ${card.player}: anulo una carta oculta de ${card.target_player}!`)
      }
    }
  }

  const activeHidden = hiddenCards.filter(c => !nullifiedCardIds.has(c.id))

  // Phase 1: Shields
  const shields: Set<string> = new Set()
  const nidos: Set<string> = new Set()
  for (const card of activeHidden) {
    if (card.card_type === 'escudo') { shields.add(card.player); cardEffects.push(`${card.player} activo Escudo`) }
    if (card.card_type === 'nido') { nidos.add(card.player); cardEffects.push(`${card.player} activo Nido`) }
  }

  // Phase 2: Mirrors
  const mirrors: Set<string> = new Set()
  for (const card of activeHidden) {
    if (card.card_type === 'espejo') { mirrors.add(card.player); cardEffects.push(`${card.player} activo Espejo`) }
  }

  // Phase 3: Offensive hidden cards
  for (const card of activeHidden) {
    if (card.card_type === 'robo_buho') {
      let topPlayer: string | null = null
      let topMinutes = Infinity
      for (const [player, data] of Object.entries(owlData)) {
        if (data.adjustedMinutes > 0 && data.adjustedMinutes < topMinutes && player !== card.player) {
          topMinutes = data.adjustedMinutes
          topPlayer = player
        }
      }
      if (topPlayer) {
        if (nidos.has(topPlayer)) {
          cardEffects.push(`Robo Buho de ${card.player} bloqueado por Nido de ${topPlayer}`)
        } else if (shields.has(topPlayer)) {
          shields.delete(topPlayer)
          cardEffects.push(`Robo Buho de ${card.player} bloqueado por Escudo de ${topPlayer}`)
        } else if (mirrors.has(topPlayer)) {
          mirrors.delete(topPlayer)
          if (owlData[card.player]) owlData[card.player].adjustedMinutes += 30
          cardEffects.push(`Robo Buho de ${card.player} reflejado por ${topPlayer}`)
        } else {
          owlData[topPlayer].adjustedMinutes += 30
          cardEffects.push(`Robo Buho: ${topPlayer} pierde 30 min`)
        }
      }
    }

    if (card.card_type === 'night_shift' && owlData[card.player]) {
      owlData[card.player].adjustedMinutes = Math.max(1, owlData[card.player].adjustedMinutes - 45)
      cardEffects.push(`Night Shift: ${card.player} gana 45 min`)
    }

    if (card.card_type === 'blackout') {
      cardEffects.push(`Blackout de ${card.player} revelado`)
    }

    if (card.card_type === 'desvelo' && owlData[card.player]) {
      const owlDate = new Date(owlData[card.player].owl_time)
      const owlHour = owlDate.getHours()
      if (owlHour >= 4 && owlHour < 6) {
        owlData[card.player].adjustedMinutes = Math.max(1, owlData[card.player].adjustedMinutes - 25)
        cardEffects.push(`Desvelo: ${card.player} owleo entre 4-6AM, +25 min bonus`)
      } else {
        cardEffects.push(`Desvelo: ${card.player} no owleo entre 4-6AM, sin efecto`)
      }
    }
  }

  // Insomnio check
  for (const card of playedCards) {
    if (card.card_type === 'insomnio' && card.target_player) {
      const targetOwl = owlData[card.target_player]
      if (targetOwl) {
        const owlHour = new Date(targetOwl.owl_time).getHours()
        if (owlHour >= 3 && owlHour < 20) {
          owlData[card.target_player].adjustedMinutes = -1
          cardEffects.push(`Insomnio: ${card.target_player} no owleo antes de 3AM, pierde la noche`)
        }
      } else {
        cardEffects.push(`Insomnio: ${card.target_player} no owleo, pierde la noche`)
      }
    }
  }

  // Determine winner
  let winner: string | null = null
  let bestMinutes = Infinity
  for (const [player, data] of Object.entries(owlData)) {
    if (data.adjustedMinutes > 0 && data.adjustedMinutes < bestMinutes) {
      bestMinutes = data.adjustedMinutes
      winner = player
    }
  }

  // Scores
  const scores: Record<string, number> = {}
  for (const p of PLAYERS) scores[p] = 0

  const dobleONadaPlayers: Set<string> = new Set()
  for (const card of activeHidden) {
    if (card.card_type === 'doble_o_nada') dobleONadaPlayers.add(card.player)
  }

  if (winner) {
    scores[winner] = dobleONadaPlayers.has(winner) ? 2 : 1
    if (dobleONadaPlayers.has(winner)) cardEffects.push(`Doble o Nada: ${winner} gano, 2 puntos!`)

    for (const loser of dobleONadaPlayers) {
      if (loser !== winner) {
        scores[winner] += 1
        cardEffects.push(`Doble o Nada: ${loser} perdio, ${winner} gana +1 extra`)
      }
    }

    for (const card of activeHidden) {
      if (card.card_type === 'lechuza' && card.player === winner) {
        scores[winner] += 1
        cardEffects.push(`Lechuza: ${winner} gana +1 punto extra!`)
      }
    }

    for (const card of activeHidden) {
      if (card.card_type === 'buho_fantasma' && card.player !== winner && scores[winner] > 0) {
        scores[winner] -= 1
        scores[card.player] += 1
        cardEffects.push(`Buho Fantasma: ${card.player} roba 1 punto a ${winner}!`)
      }
    }
  }

  const owlResults: Record<string, { time: string; minutes: number; adjustedMinutes: number; valid: boolean }> = {}
  for (const [player, data] of Object.entries(owlData)) {
    owlResults[player] = {
      time: data.owl_time,
      minutes: data.originalMinutes,
      adjustedMinutes: data.adjustedMinutes,
      valid: data.adjustedMinutes > 0,
    }
  }

  // Save results
  await db.execute({ sql: 'UPDATE nights SET winner = ?, resolved = 1 WHERE id = ?', args: [winner, nightId] })

  for (const [player, pts] of Object.entries(scores)) {
    if (pts > 0) {
      await db.execute({ sql: 'INSERT INTO scores (player, night_id, points) VALUES (?, ?, ?)', args: [player, nightId, pts] })
    }
  }

  return { winner, scores, cardEffects, owlResults }
}

async function getLatestOwls(nightId: number): Promise<Owl[]> {
  const db = await ensureDb()
  const result = await db.execute({
    sql: `SELECT o.* FROM owls o
      INNER JOIN (
        SELECT player, MAX(id) as max_id FROM owls WHERE night_id = ? GROUP BY player
      ) latest ON o.id = latest.max_id`,
    args: [nightId],
  })
  return rowsAs<Owl>(result.rows)
}

export async function getOrCreateNight(date: string): Promise<Night> {
  const db = await ensureDb()
  let result = await db.execute({ sql: 'SELECT * FROM nights WHERE date = ?', args: [date] })
  let night = rowAs<Night>(result.rows[0])
  if (!night) {
    const ins = await db.execute({ sql: 'INSERT INTO nights (date) VALUES (?)', args: [date] })
    result = await db.execute({ sql: 'SELECT * FROM nights WHERE id = ?', args: [Number(ins.lastInsertRowid)] })
    night = rowAs<Night>(result.rows[0])
  }
  return night!
}

export async function getTotalScores(): Promise<Record<string, number>> {
  const db = await ensureDb()
  const result = await db.execute({ sql: 'SELECT player, SUM(points) as total FROM scores GROUP BY player', args: [] })
  const scores: Record<string, number> = {}
  for (const p of PLAYERS) scores[p] = 0
  for (const row of result.rows) {
    const r = row as unknown as { player: string; total: number }
    scores[r.player] = r.total
  }
  return scores
}
