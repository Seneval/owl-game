'use client'

import { useState } from 'react'
import GameCard from './GameCard'
import { CARD_DEFINITIONS, type CardType } from '@/lib/cards'
import { type Player } from '@/lib/utils'

interface CardData {
  id: number
  card_type: string
  is_played: number
  definition: (typeof CARD_DEFINITIONS)[CardType]
}

interface CardHandProps {
  cards: CardData[]
  currentPlayer: Player
  onPlayCard: (cardId: number, targetPlayer?: string) => Promise<void>
  onSelectTargetCard: (cardId: number | null) => void
  targetingCardId: number | null
}

export default function CardHand({ cards, currentPlayer, onPlayCard, onSelectTargetCard, targetingCardId }: CardHandProps) {
  const [selectedCard, setSelectedCard] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)

  const handleCardClick = (cardId: number) => {
    const card = cards.find(c => c.id === cardId)
    if (!card || card.is_played) return

    if (selectedCard === cardId) {
      setSelectedCard(null)
      onSelectTargetCard(null)
      return
    }

    setSelectedCard(cardId)

    if (card.definition.needsTarget) {
      // Tell parent we need a target - owls will become tappable
      onSelectTargetCard(cardId)
    } else {
      onSelectTargetCard(null)
    }
  }

  const handlePlayNoTarget = async () => {
    if (!selectedCard || playing) return
    setPlaying(true)
    try {
      await onPlayCard(selectedCard)
      setSelectedCard(null)
      onSelectTargetCard(null)
    } finally {
      setPlaying(false)
    }
  }

  // Called from parent when an owl is tapped as target
  // This is handled in the game page now

  const playableCards = cards.filter(c => c.is_played === 0).length
  const selectedDef = selectedCard
    ? cards.find(c => c.id === selectedCard)?.definition
    : null
  const needsTarget = selectedDef?.needsTarget

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
          Tus Cartas ({playableCards})
        </h3>
        {targetingCardId && (
          <span className="text-xs text-red-500 font-bold animate-pulse">
            Toca un owl para usar la carta
          </span>
        )}
      </div>

      <div className="grid gap-2">
        {cards.map(card => (
          <GameCard
            key={card.id}
            card={card}
            selected={selectedCard === card.id}
            onPlay={handleCardClick}
          />
        ))}
      </div>

      {selectedCard && !needsTarget && (
        <button
          onClick={handlePlayNoTarget}
          disabled={playing}
          className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-white font-bold text-sm transition-colors disabled:opacity-50 shadow-sm"
        >
          {playing ? 'Jugando...' : 'Jugar Carta'}
        </button>
      )}

      {targetingCardId && (
        <button
          onClick={() => { setSelectedCard(null); onSelectTargetCard(null) }}
          className="w-full py-1.5 text-xs text-slate-400 hover:text-slate-600"
        >
          Cancelar
        </button>
      )}
    </div>
  )
}
