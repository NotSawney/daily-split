import { createClient } from '@supabase/supabase-js'

export type Question = {
  id: string
  question_text: string
  option_a: string
  option_b: string
  scheduled_date: string
  created_at: string
}

export type Vote = {
  id: string
  question_id: string
  choice: 'A' | 'B'
  prediction: 'A' | 'B'
  anonymous_id: string
  created_at: string
}

export type VoteStats = {
  total: number
  a_count: number
  b_count: number
  a_percent: number
  b_percent: number
  correct_predictions: number
  prediction_accuracy: number
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export async function getTodayQuestion(): Promise<Question | null> {
  const today = new Date().toISOString().split('T')[0]
  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .eq('scheduled_date', today)
    .single()

  if (error) return null
  return data
}

export async function getYesterdayQuestion(): Promise<Question | null> {
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .eq('scheduled_date', yesterday)
    .single()

  if (error) return null
  return data
}

export async function getVoteStats(questionId: string): Promise<VoteStats> {
  const { data: votes } = await supabase
    .from('votes')
    .select('choice, prediction')
    .eq('question_id', questionId)

  if (!votes || votes.length === 0) {
    return { total: 0, a_count: 0, b_count: 0, a_percent: 0, b_percent: 0, correct_predictions: 0, prediction_accuracy: 0 }
  }

  const total = votes.length
  const a_count = votes.filter(v => v.choice === 'A').length
  const b_count = total - a_count
  const majority = a_count >= b_count ? 'A' : 'B'
  const correct_predictions = votes.filter(v => v.prediction === majority).length

  return {
    total,
    a_count,
    b_count,
    a_percent: Math.round((a_count / total) * 100),
    b_percent: Math.round((b_count / total) * 100),
    correct_predictions,
    prediction_accuracy: Math.round((correct_predictions / total) * 100),
  }
}

export async function submitVote(
  questionId: string,
  choice: 'A' | 'B',
  prediction: 'A' | 'B',
  anonymousId: string
): Promise<{ error: string | null }> {
  const { error } = await supabase.from('votes').insert({
    question_id: questionId,
    choice,
    prediction,
    anonymous_id: anonymousId,
  })

  if (error) return { error: error.message }
  return { error: null }
}
