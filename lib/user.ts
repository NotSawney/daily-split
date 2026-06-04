const ANON_ID_KEY = 'ds_anonymous_id'
const STREAK_KEY = 'ds_streak'
const LAST_VOTE_KEY = 'ds_last_vote_date'
const VOTED_TODAY_KEY = 'ds_voted_today'

export function getAnonymousId(): string {
  let id = localStorage.getItem(ANON_ID_KEY)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(ANON_ID_KEY, id)
  }
  return id
}

export type UserStats = {
  streak: number
  lastVoteDate: string | null
  votedToday: boolean
}

export function getUserStats(): UserStats {
  const today = new Date().toISOString().split('T')[0]
  const lastVoteDate = localStorage.getItem(LAST_VOTE_KEY)
  const votedToday = lastVoteDate === today

  const streak = Number(localStorage.getItem(STREAK_KEY) ?? 0)

  return { streak, lastVoteDate, votedToday }
}

export function recordVote(): void {
  const today = new Date().toISOString().split('T')[0]
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
  const lastVoteDate = localStorage.getItem(LAST_VOTE_KEY)
  const currentStreak = Number(localStorage.getItem(STREAK_KEY) ?? 0)

  const newStreak = lastVoteDate === yesterday ? currentStreak + 1 : 1

  localStorage.setItem(LAST_VOTE_KEY, today)
  localStorage.setItem(STREAK_KEY, String(newStreak))
  localStorage.setItem(VOTED_TODAY_KEY, 'true')
}

export function hasVotedToday(): boolean {
  const today = new Date().toISOString().split('T')[0]
  return localStorage.getItem(LAST_VOTE_KEY) === today
}
