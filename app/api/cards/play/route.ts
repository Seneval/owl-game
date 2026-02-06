import { NextRequest, NextResponse } from 'next/server'
import { ensureDb, rowAs, rowsAs, type CardDeal, type Owl } from '@/lib/db'
import { getCurrentNightDate, isValidPlayer } from '@/lib/utils'
import { getOrCreateNight } from '@/lib/game'
import { CARD_DEFINITIONS, type CardType } from '@/lib/cards'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { player, cardId, targetPlayer } = body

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

  const cardResult = await db.execute({
    sql: 'SELECT * FROM card_deals WHERE id = ? AND night_id = ? AND player = ? AND is_played = 0',
    args: [cardId, night.id, player],
  })
  const card = rowAs<CardDeal>(cardResult.rows[0])

  if (!card) {
    return NextResponse.json({ error: 'Carta no encontrada o ya jugada' }, { status: 400 })
  }

  const def = CARD_DEFINITIONS[card.card_type as CardType]

  if (def.needsTarget) {
    if (!targetPlayer || !isValidPlayer(targetPlayer)) {
      return NextResponse.json({ error: 'Necesitas elegir un target' }, { status: 400 })
    }
    if (targetPlayer === player) {
      return NextResponse.json({ error: 'No puedes targetear a ti mismo' }, { status: 400 })
    }
  }

  const now = new Date().toISOString()

  await db.execute({
    sql: 'UPDATE card_deals SET is_played = 1, target_player = ?, played_at = ? WHERE id = ?',
    args: [targetPlayer || null, now, cardId],
  })

  let effectMessage = ''

  if (def.kind === 'active') {
    switch (card.card_type as CardType) {
      case 'sabotaje': {
        const nidoResult = await db.execute({
          sql: "SELECT * FROM card_deals WHERE night_id = ? AND player = ? AND card_type = 'nido' AND is_played = 1",
          args: [night.id, targetPlayer],
        })
        if (nidoResult.rows.length > 0) {
          effectMessage = `Sabotaje bloqueado! ${targetPlayer} tiene Nido activo.`
        } else {
          await db.execute({ sql: 'DELETE FROM owls WHERE night_id = ? AND player = ?', args: [night.id, targetPlayer] })
          effectMessage = `Sabotaje! Los owls de ${targetPlayer} fueron reseteados!`
        }
        break
      }
      case 'toque_de_queda': {
        effectMessage = `Toque de Queda! ${targetPlayer} no puede owlear de 11pm a 2am.`
        break
      }
      case 'insomnio': {
        effectMessage = `Insomnio! ${targetPlayer} debe owlear antes de 3am o pierde la noche.`
        break
      }
      case 'copia': {
        const lastResult = await db.execute({
          sql: 'SELECT * FROM card_deals WHERE night_id = ? AND player != ? AND is_played = 1 ORDER BY played_at DESC LIMIT 1',
          args: [night.id, player],
        })
        const lastCard = rowAs<CardDeal>(lastResult.rows[0])

        if (lastCard) {
          const copiedDef = CARD_DEFINITIONS[lastCard.card_type as CardType]
          effectMessage = `Copia! Copiaste ${copiedDef.name} de ${lastCard.player}.`

          if (lastCard.card_type === 'sabotaje' && targetPlayer) {
            await db.execute({ sql: 'DELETE FROM owls WHERE night_id = ? AND player = ?', args: [night.id, targetPlayer] })
            effectMessage += ` Los owls de ${targetPlayer} reseteados!`
          } else if (lastCard.card_type === 'toque_de_queda' && targetPlayer) {
            await db.execute({
              sql: "INSERT INTO card_deals (night_id, player, card_type, is_played, is_hidden, target_player, played_at) VALUES (?, ?, 'toque_de_queda', 1, 0, ?, ?)",
              args: [night.id, player, targetPlayer, now],
            })
            effectMessage += ` ${targetPlayer} bajo Toque de Queda!`
          } else if (lastCard.card_type === 'insomnio' && targetPlayer) {
            await db.execute({
              sql: "INSERT INTO card_deals (night_id, player, card_type, is_played, is_hidden, target_player, played_at) VALUES (?, ?, 'insomnio', 1, 0, ?, ?)",
              args: [night.id, player, targetPlayer, now],
            })
            effectMessage += ` ${targetPlayer} bajo Insomnio!`
          }
        } else {
          effectMessage = 'Copia! No hay cartas para copiar.'
        }
        break
      }
      case 'trasnochador': {
        const tOwlResult = await db.execute({
          sql: 'SELECT * FROM owls WHERE night_id = ? AND player = ? ORDER BY id DESC LIMIT 1',
          args: [night.id, targetPlayer],
        })
        const targetOwl = rowAs<Owl>(tOwlResult.rows[0])
        if (targetOwl) {
          const owlDate = new Date(targetOwl.owl_time)
          owlDate.setMinutes(owlDate.getMinutes() - 20)
          await db.execute({ sql: 'UPDATE owls SET owl_time = ? WHERE id = ?', args: [owlDate.toISOString(), targetOwl.id] })
          effectMessage = `Trasnochador! El owl de ${targetPlayer} fue movido 20 min mas lejos de 7AM.`
        } else {
          effectMessage = `Trasnochador! ${targetPlayer} no tiene owl, sin efecto.`
        }
        break
      }
      case 'luna_llena': {
        effectMessage = `Luna Llena! Las cartas ocultas de ${targetPlayer} seran anuladas al resolver.`
        break
      }
      case 'aullido': {
        effectMessage = `Aullido! Una carta oculta de ${targetPlayer} sera anulada al resolver.`
        break
      }
      case 'cambiazo': {
        const myOwlResult = await db.execute({
          sql: 'SELECT * FROM owls WHERE night_id = ? AND player = ? ORDER BY id DESC LIMIT 1',
          args: [night.id, player],
        })
        const theirOwlResult = await db.execute({
          sql: 'SELECT * FROM owls WHERE night_id = ? AND player = ? ORDER BY id DESC LIMIT 1',
          args: [night.id, targetPlayer],
        })
        const myOwl = rowAs<Owl>(myOwlResult.rows[0])
        const theirOwl = rowAs<Owl>(theirOwlResult.rows[0])

        if (myOwl && theirOwl) {
          const myTime = myOwl.owl_time
          const theirTime = theirOwl.owl_time
          await db.execute({ sql: 'UPDATE owls SET owl_time = ? WHERE id = ?', args: [theirTime, myOwl.id] })
          await db.execute({ sql: 'UPDATE owls SET owl_time = ? WHERE id = ?', args: [myTime, theirOwl.id] })
          effectMessage = `Cambiazo! Intercambiaste owl times con ${targetPlayer}!`
        } else if (!myOwl) {
          effectMessage = `Cambiazo! No tienes owl para intercambiar.`
        } else {
          effectMessage = `Cambiazo! ${targetPlayer} no tiene owl para intercambiar.`
        }
        break
      }
      case 'sonambulo': {
        const sonOwlResult = await db.execute({
          sql: 'SELECT * FROM owls WHERE night_id = ? AND player = ? ORDER BY id DESC LIMIT 1',
          args: [night.id, targetPlayer],
        })
        const sonOwl = rowAs<Owl>(sonOwlResult.rows[0])
        if (sonOwl) {
          await db.execute({ sql: 'UPDATE owls SET owl_time = ? WHERE id = ?', args: [now, sonOwl.id] })
          effectMessage = `Sonambulo! El owl de ${targetPlayer} fue reseteado al tiempo actual.`
        } else {
          effectMessage = `Sonambulo! ${targetPlayer} no tiene owl, sin efecto.`
        }
        break
      }
      default:
        effectMessage = `${def.emoji} ${def.name} jugada.`
    }
  } else {
    effectMessage = `${def.emoji} ${def.name} sera revelada al resolver la noche.`
  }

  return NextResponse.json({
    success: true,
    message: effectMessage,
    cardType: card.card_type,
    kind: def.kind,
  })
}
