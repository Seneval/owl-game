import { createClient, type Client, type Row } from '@libsql/client'

let client: Client | null = null
let initialized = false

export function getDb(): Client {
  if (!client) {
    client = createClient({
      url: process.env.TURSO_DATABASE_URL || 'file:owl-game.db',
      authToken: process.env.TURSO_AUTH_TOKEN,
    })
  }
  return client
}

export async function ensureDb(): Promise<Client> {
  const db = getDb()
  if (!initialized) {
    await db.executeMultiple(`
      CREATE TABLE IF NOT EXISTS nights (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT UNIQUE NOT NULL,
        winner TEXT,
        resolved INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS owls (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        night_id INTEGER REFERENCES nights(id),
        player TEXT NOT NULL,
        owl_time TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS card_deals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        night_id INTEGER REFERENCES nights(id),
        player TEXT NOT NULL,
        card_type TEXT NOT NULL,
        is_played INTEGER DEFAULT 0,
        is_hidden INTEGER DEFAULT 1,
        target_player TEXT,
        played_at TEXT
      );

      CREATE TABLE IF NOT EXISTS scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        player TEXT NOT NULL,
        night_id INTEGER REFERENCES nights(id),
        points INTEGER DEFAULT 0
      );
    `)
    initialized = true
  }
  return db
}

// Helper to cast Row to typed object
export function rowAs<T>(row: Row | undefined): T | undefined {
  if (!row) return undefined
  return row as unknown as T
}

export function rowsAs<T>(rows: Row[]): T[] {
  return rows as unknown as T[]
}

export type Night = {
  id: number
  date: string
  winner: string | null
  resolved: number
}

export type Owl = {
  id: number
  night_id: number
  player: string
  owl_time: string
  created_at: string
}

export type CardDeal = {
  id: number
  night_id: number
  player: string
  card_type: string
  is_played: number
  is_hidden: number
  target_player: string | null
  played_at: string | null
}
