'use client'

import { type CardDefinition } from '@/lib/cards'

interface GameCardProps {
  card: {
    id: number
    card_type: string
    is_played: number
    definition: CardDefinition
  }
  onPlay?: (cardId: number) => void
  selected?: boolean
  compact?: boolean
}

export default function GameCard({ card, onPlay, selected, compact }: GameCardProps) {
  const def = card.definition
  const isPlayed = card.is_played === 1
  const kindColor = def.kind === 'active'
    ? 'border-red-300 bg-red-50'
    : 'border-purple-300 bg-purple-50'
  const kindLabel = def.kind === 'active' ? 'ACTIVA' : 'OCULTA'
  const kindLabelColor = def.kind === 'active'
    ? 'text-red-600 bg-red-100'
    : 'text-purple-600 bg-purple-100'

  if (compact) {
    return (
      <div className={`
        inline-flex items-center gap-1 px-2 py-1 rounded text-xs
        ${isPlayed ? 'opacity-50' : ''}
        ${kindColor} border
      `}>
        <span>{def.emoji}</span>
        <span className="text-slate-700">{def.name}</span>
      </div>
    )
  }

  return (
    <button
      onClick={() => !isPlayed && onPlay?.(card.id)}
      disabled={isPlayed}
      className={`
        relative w-full p-3 rounded-xl border-2 transition-all duration-200
        ${isPlayed
          ? 'border-slate-200 bg-slate-100 opacity-40 cursor-not-allowed'
          : selected
            ? 'border-amber-400 bg-amber-50 scale-105 shadow-lg shadow-amber-200/40'
            : `${kindColor} hover:scale-102 hover:brightness-95 cursor-pointer`
        }
      `}
    >
      <div className="flex items-start gap-2">
        <span className="text-2xl">{def.emoji}</span>
        <div className="flex-1 text-left">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-slate-800">{def.name}</span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${kindLabelColor}`}>
              {kindLabel}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">{def.description}</p>
          {def.needsTarget && !isPlayed && (
            <p className="text-[10px] text-amber-600 mt-1 font-semibold">Requiere target</p>
          )}
        </div>
      </div>
      {isPlayed && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-slate-400 font-bold text-sm bg-white/80 px-3 py-1 rounded">JUGADA</span>
        </div>
      )}
    </button>
  )
}
