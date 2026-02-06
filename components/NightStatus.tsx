'use client'

import { useEffect, useState } from 'react'

interface NightStatusProps {
  nightDate: string | null
  isActive: boolean
  resolved: boolean
  winner: string | null
}

export default function NightStatus({ nightDate, isActive, resolved, winner }: NightStatusProps) {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })

  const getTimeUntil7AM = () => {
    const now = new Date()
    const hour = now.getHours()
    let target = new Date(now)

    if (hour >= 20) {
      target.setDate(target.getDate() + 1)
    }
    target.setHours(7, 0, 0, 0)

    const diff = target.getTime() - now.getTime()
    if (diff <= 0) return null

    const hours = Math.floor(diff / (1000 * 60 * 60))
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const secs = Math.floor((diff % (1000 * 60)) / 1000)

    return `${hours}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`
  }

  const timeUntil = getTimeUntil7AM()

  return (
    <div className="text-center space-y-1">
      <div className="text-3xl font-mono font-bold text-amber-600">
        {formatTime(time)}
      </div>

      {isActive && nightDate && (
        <div className="space-y-1">
          <p className="text-xs text-slate-400">
            Noche del {new Date(nightDate + 'T20:00:00').toLocaleDateString('es', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          {timeUntil && (
            <p className="text-xs text-slate-500">
              Deadline en <span className="text-amber-600 font-mono font-semibold">{timeUntil}</span>
            </p>
          )}
        </div>
      )}

      {!isActive && (
        <p className="text-sm text-slate-400">
          No hay noche activa. Vuelve a las 8:00 PM.
        </p>
      )}

      {resolved && winner && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 mt-2">
          <p className="text-emerald-700 font-bold text-sm capitalize">
            Ganador: {winner}
          </p>
        </div>
      )}
    </div>
  )
}
