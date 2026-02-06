'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import OwlCharacter from '@/components/OwlCharacter'
import { type Player } from '@/lib/utils'

const PLAYERS: { id: Player; tagline: string }[] = [
  { id: 'michi', tagline: 'El nocturno silencioso' },
  { id: 'ferchas', tagline: 'La reina de la madrugada' },
  { id: 'afro', tagline: 'El buho indomable' },
]

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    const saved = localStorage.getItem('owl-player')
    if (saved) {
      router.push('/game')
    }
  }, [router])

  const selectPlayer = (player: Player) => {
    localStorage.setItem('owl-player', player)
    router.push('/game')
  }

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 py-12">
      <div className="text-center mb-12 space-y-3">
        <h1 className="text-5xl font-black text-amber-600 tracking-tight">
          EL OWL GAME
        </h1>
        <p className="text-slate-400 text-sm">
          Quien es el ultimo buho despierto?
        </p>
        <div className="flex justify-center gap-1 text-2xl">
          <span>🦉</span>
        </div>
      </div>

      <div className="space-y-2 mb-10">
        <p className="text-center text-sm text-slate-500 font-bold uppercase tracking-wider">
          Elige tu Owl
        </p>
      </div>

      <div className="flex gap-8">
        {PLAYERS.map(({ id, tagline }) => (
          <div key={id} className="flex flex-col items-center gap-2">
            <OwlCharacter
              player={id}
              size="lg"
              onClick={() => selectPlayer(id)}
            />
            <p className="text-[10px] text-slate-400 text-center max-w-[80px]">
              {tagline}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-16 text-xs text-slate-300 text-center max-w-xs">
        Presiona OWL cada noche (8PM - 6:59AM). El mas cerca de las 7AM sin pasarse, gana.
      </p>
    </main>
  )
}
