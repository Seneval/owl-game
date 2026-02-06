'use client'

import { CARD_DEFINITIONS, type CardType } from '@/lib/cards'
import type { CardDeal } from '@/lib/db'

interface PlayFieldProps {
  activeCards: CardDeal[]
  hiddenCardCounts: Record<string, number>
}

export default function PlayField({ activeCards, hiddenCardCounts }: PlayFieldProps) {
  if (activeCards.length === 0 && Object.values(hiddenCardCounts).every(c => c === 0)) {
    return null
  }

  return (
    <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-sm">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
        Campo de Juego
      </h3>

      {activeCards.length > 0 && (
        <div className="space-y-1.5 mb-2">
          {activeCards.map(card => {
            const def = CARD_DEFINITIONS[card.card_type as CardType]
            return (
              <div
                key={card.id}
                className="flex items-center gap-2 text-xs bg-red-50 border border-red-200 rounded-lg px-2 py-1.5"
              >
                <span>{def?.emoji}</span>
                <span className="font-bold text-slate-700">{def?.name}</span>
                <span className="text-slate-400">
                  {card.player} → {card.target_player}
                </span>
              </div>
            )
          })}
        </div>
      )}

      {Object.entries(hiddenCardCounts).some(([_, count]) => count > 0) && (
        <div className="flex gap-2 flex-wrap">
          {Object.entries(hiddenCardCounts).map(([player, count]) => {
            if (count === 0) return null
            return (
              <div
                key={player}
                className="flex items-center gap-1.5 text-xs bg-purple-50 border border-purple-200 rounded-lg px-2 py-1"
              >
                <span className="text-purple-500">?</span>
                <span className="capitalize text-slate-600">{player}</span>
                <span className="text-purple-500 font-bold">x{count}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
