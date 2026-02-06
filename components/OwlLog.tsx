'use client'

const PLAYER_COLORS: Record<string, string> = {
  michi: 'text-amber-600',
  ferchas: 'text-purple-600',
  afro: 'text-blue-600',
}

const PLAYER_DOT: Record<string, string> = {
  michi: 'bg-amber-400',
  ferchas: 'bg-purple-400',
  afro: 'bg-blue-400',
}

interface OwlLogEntry {
  player: string
  time: string | null
  hidden: boolean
}

interface OwlLogProps {
  entries: OwlLogEntry[]
}

export default function OwlLog({ entries }: OwlLogProps) {
  if (entries.length === 0) return null

  return (
    <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-sm">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
        Owl Log
      </h3>
      <div className="space-y-1 max-h-40 overflow-y-auto">
        {entries.map((entry, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <div className={`w-2 h-2 rounded-full ${PLAYER_DOT[entry.player] || 'bg-slate-300'}`} />
            <span className={`font-bold capitalize ${PLAYER_COLORS[entry.player] || 'text-slate-600'}`}>
              {entry.player}
            </span>
            {entry.hidden ? (
              <span className="text-slate-300 italic">oculto</span>
            ) : entry.time ? (
              <span className="font-mono text-slate-500">
                {new Date(entry.time).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  second: '2-digit',
                  hour12: true,
                })}
              </span>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}
