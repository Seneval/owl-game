'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Scoreboard from '@/components/Scoreboard'
import { CARD_DEFINITIONS, type CardType } from '@/lib/cards'

interface NightDetail {
  id: number
  date: string
  winner: string | null
  resolved: number
  cards: {
    id: number
    player: string
    card_type: string
    target_player: string | null
    definition: (typeof CARD_DEFINITIONS)[CardType]
  }[]
  scores: { player: string; points: number }[]
}

export default function HistoryPage() {
  const router = useRouter()
  const [nights, setNights] = useState<NightDetail[]>([])
  const [totalScores, setTotalScores] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await fetch('/api/history')
        const data = await res.json()
        setNights(data.nights || [])
        setTotalScores(data.totalScores || {})
      } catch (e) {
        console.error('Failed to fetch history', e)
      } finally {
        setLoading(false)
      }
    }
    fetchHistory()
  }, [])

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + 'T20:00:00')
    return date.toLocaleDateString('es', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <main className="flex-1 flex flex-col px-4 py-4 gap-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.push('/game')}
          className="text-xs text-slate-400 hover:text-slate-600"
        >
          Volver
        </button>
        <h1 className="text-lg font-bold text-amber-600">Historial</h1>
        <div className="w-12" />
      </div>

      <Scoreboard scores={totalScores} />

      {loading && (
        <p className="text-center text-slate-400 text-sm">Cargando...</p>
      )}

      {!loading && nights.length === 0 && (
        <p className="text-center text-slate-400 text-sm mt-8">
          No hay noches registradas aun.
        </p>
      )}

      <div className="space-y-3">
        {nights.map(night => (
          <div
            key={night.id}
            className="bg-white rounded-xl p-3 border border-slate-200 shadow-sm"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-slate-700">
                {formatDate(night.date)}
              </span>
              {night.resolved ? (
                night.winner ? (
                  <span className="text-xs text-emerald-600 font-bold capitalize">
                    {night.winner}
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">Sin ganador</span>
                )
              ) : (
                <span className="text-xs text-amber-600">En curso...</span>
              )}
            </div>

            {night.scores.length > 0 && (
              <div className="flex gap-3 mb-2">
                {night.scores.map(s => (
                  <span key={s.player} className="text-xs text-slate-500 capitalize">
                    {s.player}: <span className="text-amber-600 font-semibold">+{s.points}</span>
                  </span>
                ))}
              </div>
            )}

            {night.cards.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {night.cards.map(card => (
                  <div
                    key={card.id}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-slate-50 border border-slate-200"
                  >
                    <span>{card.definition?.emoji}</span>
                    <span className="capitalize text-slate-600">{card.player}</span>
                    {card.target_player && (
                      <span className="text-slate-400">{card.target_player}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </main>
  )
}
