'use client'

interface ScoreboardProps {
  scores: Record<string, number>
}

const PLAYER_COLORS: Record<string, string> = {
  michi: 'text-amber-600',
  ferchas: 'text-purple-600',
  afro: 'text-blue-600',
}

export default function Scoreboard({ scores }: ScoreboardProps) {
  const sorted = Object.entries(scores).sort(([, a], [, b]) => b - a)

  return (
    <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-sm">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
        Scoreboard
      </h3>
      <div className="space-y-1.5">
        {sorted.map(([player, points], i) => (
          <div
            key={player}
            className="flex items-center justify-between px-2 py-1"
          >
            <div className="flex items-center gap-2">
              <span className="text-slate-300 text-xs w-4">{i + 1}.</span>
              <span className={`font-bold capitalize ${PLAYER_COLORS[player] || 'text-slate-800'}`}>
                {player}
              </span>
            </div>
            <span className="font-mono font-bold text-slate-800">
              {points} <span className="text-xs text-slate-400">pts</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
