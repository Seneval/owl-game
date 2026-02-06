'use client'

import { useState } from 'react'

interface OwlButtonProps {
  onPress: () => Promise<void>
  disabled?: boolean
  lastOwlTime?: string | null
}

export default function OwlButton({ onPress, disabled, lastOwlTime }: OwlButtonProps) {
  const [pressing, setPressing] = useState(false)
  const [justPressed, setJustPressed] = useState(false)

  const handlePress = async () => {
    if (disabled || pressing) return
    setPressing(true)
    setJustPressed(true)
    try {
      await onPress()
    } finally {
      setPressing(false)
      setTimeout(() => setJustPressed(false), 2000)
    }
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        onClick={handlePress}
        disabled={disabled || pressing}
        className={`
          relative w-32 h-32 rounded-full
          bg-gradient-to-b from-amber-400 to-amber-600
          text-white font-black text-2xl
          transition-all duration-200
          ${disabled ? 'opacity-40 cursor-not-allowed grayscale' : 'hover:from-amber-300 hover:to-amber-500 active:scale-95'}
          ${justPressed ? 'animate-owl-press' : ''}
          ${!disabled ? 'animate-pulse-glow' : ''}
          shadow-lg shadow-amber-300/40
        `}
      >
        <span className="text-4xl block mb-1">🦉</span>
        <span className="text-sm tracking-wider">OWL!</span>
      </button>

      {lastOwlTime && (
        <div className={`text-center transition-all duration-500 ${justPressed ? 'text-emerald-600 scale-110' : 'text-slate-500'}`}>
          <p className="text-xs text-slate-400">Tu ultimo owl:</p>
          <p className="font-mono text-sm font-semibold">
            {new Date(lastOwlTime).toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              second: '2-digit',
              hour12: true,
            })}
          </p>
        </div>
      )}

      {justPressed && (
        <p className="text-emerald-600 text-sm font-bold animate-reveal">OWL registrado!</p>
      )}
    </div>
  )
}
