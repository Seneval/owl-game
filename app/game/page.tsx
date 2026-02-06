'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import OwlCharacter from '@/components/OwlCharacter'
import OwlButton from '@/components/OwlButton'
import CardHand from '@/components/CardHand'
import PlayField from '@/components/PlayField'
import NightStatus from '@/components/NightStatus'
import OwlLog from '@/components/OwlLog'
import GameTips from '@/components/GameTips'
import { PLAYERS, type Player } from '@/lib/utils'
import { CARD_DEFINITIONS, type CardType } from '@/lib/cards'
import type { CardDeal } from '@/lib/db'

interface OwlLogEntry {
  player: string
  time: string | null
  hidden: boolean
}

interface NightData {
  active: boolean
  message?: string
  night?: {
    id: number
    date: string
    resolved: number
    winner: string | null
  }
  owls?: Record<string, { time: string | null; hasOwl: boolean }>
  owlLog?: OwlLogEntry[]
  activeCards?: CardDeal[]
  hiddenCardCounts?: Record<string, number>
}

interface CardData {
  id: number
  card_type: string
  is_played: number
  definition: (typeof CARD_DEFINITIONS)[CardType]
}

export default function GamePage() {
  const router = useRouter()
  const [player, setPlayer] = useState<Player | null>(null)
  const [nightData, setNightData] = useState<NightData | null>(null)
  const [cards, setCards] = useState<CardData[]>([])
  const [message, setMessage] = useState<string | null>(null)
  const [targetingCardId, setTargetingCardId] = useState<number | null>(null)
  const [resolveResult, setResolveResult] = useState<{
    winner: string | null
    cardEffects: string[]
    scores: Record<string, number>
  } | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem('owl-player') as Player | null
    if (!saved) {
      router.push('/')
      return
    }
    setPlayer(saved)
  }, [router])

  const fetchNight = useCallback(async () => {
    if (!player) return
    try {
      const res = await fetch(`/api/night?player=${player}`)
      const data: NightData = await res.json()
      setNightData(data)
    } catch (e) {
      console.error('Failed to fetch night', e)
    }
  }, [player])

  const fetchCards = useCallback(async () => {
    if (!player) return
    try {
      const res = await fetch(`/api/cards?player=${player}`)
      const data = await res.json()
      setCards(data.cards || [])
    } catch (e) {
      console.error('Failed to fetch cards', e)
    }
  }, [player])

  useEffect(() => {
    if (player) {
      fetchNight()
      fetchCards()
    }
  }, [player, fetchNight, fetchCards])

  // Poll every 30 seconds
  useEffect(() => {
    if (!player) return
    const interval = setInterval(() => {
      fetchNight()
      fetchCards()
    }, 30000)
    return () => clearInterval(interval)
  }, [player, fetchNight, fetchCards])

  const handleOwl = async () => {
    if (!player) return
    const res = await fetch('/api/owl', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ player }),
    })
    const data = await res.json()
    if (data.error) {
      setMessage(data.error)
    } else {
      setMessage(data.message)
    }
    setTimeout(() => setMessage(null), 3000)
    fetchNight()
  }

  const handlePlayCard = async (cardId: number, targetPlayer?: string) => {
    if (!player) return
    const res = await fetch('/api/cards/play', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ player, cardId, targetPlayer }),
    })
    const data = await res.json()
    if (data.error) {
      setMessage(data.error)
    } else {
      setMessage(data.message)
    }
    setTimeout(() => setMessage(null), 4000)
    setTargetingCardId(null)
    fetchCards()
    fetchNight()
  }

  const handleOwlTap = (tappedPlayer: Player) => {
    if (!targetingCardId || tappedPlayer === player) return
    // Play the card targeting this owl
    handlePlayCard(targetingCardId, tappedPlayer)
  }

  const handleResolve = async () => {
    const res = await fetch('/api/night/resolve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nightId: nightData?.night?.id }),
    })
    const data = await res.json()
    if (data.error) {
      setMessage(data.error)
      setTimeout(() => setMessage(null), 3000)
    } else {
      setResolveResult({
        winner: data.winner,
        cardEffects: data.cardEffects,
        scores: data.scores,
      })
      fetchNight()
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('owl-player')
    router.push('/')
  }

  if (!player) return null

  const myOwl = nightData?.owls?.[player]
  const isNightActive = nightData?.active && !nightData?.night?.resolved

  return (
    <main className="flex-1 flex flex-col px-4 py-4 gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button onClick={handleLogout} className="text-xs text-slate-400 hover:text-slate-600">
          Cambiar owl
        </button>
        <span className="text-xs text-slate-500 capitalize font-bold">{player}</span>
        <button
          onClick={() => router.push('/history')}
          className="text-xs text-slate-400 hover:text-slate-600"
        >
          Historial
        </button>
      </div>

      {/* Night Status */}
      <NightStatus
        nightDate={nightData?.night?.date || null}
        isActive={nightData?.active || false}
        resolved={!!nightData?.night?.resolved}
        winner={nightData?.night?.winner || null}
      />

      {/* Game Tip */}
      <GameTips />

      {/* Message bar */}
      {message && (
        <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-center text-sm shadow-sm animate-reveal text-slate-700">
          {message}
        </div>
      )}

      {/* Targeting hint */}
      {targetingCardId && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-center text-xs text-red-600 font-semibold animate-pulse">
          Toca el owl al que quieres dirigir la carta
        </div>
      )}

      {/* Owls status */}
      {nightData?.active && (
        <div className="flex justify-center gap-6">
          {PLAYERS.map(p => (
            <OwlCharacter
              key={p}
              player={p}
              size="sm"
              owlTime={nightData.owls?.[p]?.time}
              hasOwl={nightData.owls?.[p]?.hasOwl || false}
              hiddenCards={nightData.hiddenCardCounts?.[p] || 0}
              sleeping={!nightData.owls?.[p]?.hasOwl}
              isTarget={!!targetingCardId && p !== player}
              onClick={targetingCardId && p !== player ? () => handleOwlTap(p) : undefined}
            />
          ))}
        </div>
      )}

      {/* Owl Log */}
      {nightData?.owlLog && nightData.owlLog.length > 0 && (
        <OwlLog entries={nightData.owlLog} />
      )}

      {/* Play Field */}
      {nightData?.active && (
        <PlayField
          activeCards={nightData.activeCards || []}
          hiddenCardCounts={nightData.hiddenCardCounts || {}}
        />
      )}

      {/* OWL Button */}
      {isNightActive && (
        <div className="flex justify-center py-2">
          <OwlButton
            onPress={handleOwl}
            disabled={!isNightActive}
            lastOwlTime={myOwl?.time}
          />
        </div>
      )}

      {/* Cards */}
      {isNightActive && cards.length > 0 && (
        <CardHand
          cards={cards}
          currentPlayer={player}
          onPlayCard={handlePlayCard}
          onSelectTargetCard={setTargetingCardId}
          targetingCardId={targetingCardId}
        />
      )}

      {/* Resolve button */}
      {nightData?.active && !nightData?.night?.resolved && (
        <button
          onClick={handleResolve}
          className="mt-2 py-2 px-4 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-slate-700 hover:border-slate-300 text-xs transition-colors shadow-sm"
        >
          Resolver Noche (Manual)
        </button>
      )}

      {/* Resolution result */}
      {resolveResult && (
        <div className="bg-white border border-amber-200 rounded-xl p-4 space-y-3 animate-reveal shadow-sm">
          <h3 className="text-amber-600 font-bold text-center">
            Noche Resuelta!
          </h3>
          {resolveResult.winner ? (
            <p className="text-center text-lg text-slate-700">
              Ganador: <span className="font-bold text-emerald-600 capitalize">{resolveResult.winner}</span>
            </p>
          ) : (
            <p className="text-center text-slate-400">Sin ganador esta noche</p>
          )}
          {resolveResult.cardEffects.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs text-slate-400 font-bold">Efectos de cartas:</p>
              {resolveResult.cardEffects.map((effect, i) => (
                <p key={i} className="text-xs text-slate-500">{effect}</p>
              ))}
            </div>
          )}
          {Object.entries(resolveResult.scores).some(([, pts]) => pts > 0) && (
            <div className="space-y-1">
              <p className="text-xs text-slate-400 font-bold">Puntos:</p>
              {Object.entries(resolveResult.scores).map(([p, pts]) => (
                pts > 0 && (
                  <p key={p} className="text-xs capitalize">
                    <span className="text-amber-600 font-semibold">{p}</span>: +{pts} pts
                  </p>
                )
              ))}
            </div>
          )}
          <button
            onClick={() => setResolveResult(null)}
            className="w-full py-1.5 text-xs text-slate-400 hover:text-slate-600"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Spacer */}
      <div className="flex-1" />
    </main>
  )
}
