export const PLAYERS = ['michi', 'ferchas', 'afro'] as const
export type Player = (typeof PLAYERS)[number]

// A "night" runs from 8:00 PM to 6:59 AM
// The night date is the date when the night STARTS (the evening date)
export function getCurrentNightDate(): string | null {
  const now = new Date()
  const hour = now.getHours()

  // 8PM - 11:59PM: night started today
  if (hour >= 20) {
    return formatDate(now)
  }
  // 12AM - 6:59AM: night started yesterday
  if (hour < 7) {
    const yesterday = new Date(now)
    yesterday.setDate(yesterday.getDate() - 1)
    return formatDate(yesterday)
  }
  // 7AM - 7:59PM: no active night
  return null
}

export function isOwlTime(): boolean {
  const hour = new Date().getHours()
  return hour >= 20 || hour < 7
}

export function isPastDeadline(): boolean {
  const hour = new Date().getHours()
  // 7AM+ and before 8PM = past deadline (night is over)
  return hour >= 7 && hour < 20
}

export function formatDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// Calculate minutes from midnight for an owl time
// Used to determine who is closest to 7:00 AM (420 minutes)
export function minutesFromMidnight(isoString: string): number {
  const date = new Date(isoString)
  return date.getHours() * 60 + date.getMinutes()
}

// Calculate how close an owl time is to 7:00 AM
// Returns minutes before 7:00 AM (lower = closer = better)
// Returns -1 if owl is at or past 7:00 AM (invalid)
export function minutesBefore7AM(isoString: string): number {
  const mins = minutesFromMidnight(isoString)
  const deadline = 7 * 60 // 420 minutes = 7:00 AM

  if (mins >= deadline && mins < 20 * 60) {
    // Between 7:00 AM and 8:00 PM - past deadline
    return -1
  }

  if (mins < deadline) {
    // After midnight, before 7 AM
    return deadline - mins
  }

  // Before midnight (8PM-11:59PM)
  // Minutes until midnight + minutes from midnight to 7AM
  return (24 * 60 - mins) + deadline
}

export function formatOwlTime(isoString: string): string {
  const date = new Date(isoString)
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

export function formatNightDate(dateStr: string): string {
  const date = new Date(dateStr + 'T20:00:00')
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function isValidPlayer(player: string): player is Player {
  return PLAYERS.includes(player as Player)
}
