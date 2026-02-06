'use client'

import { type Player } from '@/lib/utils'

const OWL_STYLES: Record<Player, { color: string; bg: string; border: string; name: string }> = {
  michi: {
    color: 'text-amber-600',
    bg: 'from-amber-100 to-amber-50',
    border: 'border-amber-300',
    name: 'Michi',
  },
  ferchas: {
    color: 'text-purple-600',
    bg: 'from-purple-100 to-purple-50',
    border: 'border-purple-300',
    name: 'Ferchas',
  },
  afro: {
    color: 'text-blue-600',
    bg: 'from-blue-100 to-blue-50',
    border: 'border-blue-300',
    name: 'Afro',
  },
}

interface OwlCharacterProps {
  player: Player
  size?: 'sm' | 'md' | 'lg'
  selected?: boolean
  onClick?: () => void
  owlTime?: string | null
  hasOwl?: boolean
  hiddenCards?: number
  sleeping?: boolean
  isTarget?: boolean
}

export default function OwlCharacter({
  player,
  size = 'md',
  selected = false,
  onClick,
  owlTime,
  hasOwl,
  hiddenCards = 0,
  sleeping = false,
  isTarget = false,
}: OwlCharacterProps) {
  const style = OWL_STYLES[player]
  const sizeClasses = {
    sm: 'w-20 h-20 text-3xl',
    md: 'w-28 h-28 text-5xl',
    lg: 'w-40 h-40 text-7xl',
  }

  return (
    <button
      onClick={onClick}
      className={`
        relative flex flex-col items-center gap-2 transition-all duration-300
        ${onClick ? 'cursor-pointer hover:scale-105' : 'cursor-default'}
        ${selected ? 'scale-110' : ''}
        ${isTarget ? 'animate-pulse' : ''}
      `}
    >
      <div
        className={`
          ${sizeClasses[size]} rounded-full
          bg-gradient-to-b ${style.bg}
          border-2 ${
            isTarget
              ? 'border-red-400 shadow-lg shadow-red-200 ring-2 ring-red-300 ring-offset-2'
              : selected
                ? 'border-amber-500 shadow-lg shadow-amber-200'
                : style.border
          }
          flex items-center justify-center
          ${hasOwl && !isTarget ? 'animate-float' : ''}
          transition-all duration-300
        `}
      >
        <span className={sleeping ? 'grayscale opacity-40' : ''}>🦉</span>
      </div>
      {isTarget && (
        <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider">
          Target
        </span>
      )}
      <span className={`font-bold ${style.color} text-sm`}>{style.name}</span>
      {hasOwl && owlTime && !isTarget && (
        <span className="text-xs text-emerald-600 font-mono font-semibold">
          {new Date(owlTime).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
          })}
        </span>
      )}
      {hasOwl && !owlTime && !isTarget && (
        <span className="text-xs text-slate-400 italic">Oculto</span>
      )}
      {!hasOwl && !isTarget && (
        <span className="text-xs text-slate-400">Zzz...</span>
      )}
      {hiddenCards > 0 && (
        <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
          {hiddenCards}
        </div>
      )}
    </button>
  )
}
