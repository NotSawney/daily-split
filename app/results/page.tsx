'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Question, VoteStats, getYesterdayQuestion, getVoteStats } from '@/lib/supabase'
import { getUserStats } from '@/lib/user'
import ResultBar from '@/components/ResultBar'

export default function ResultsPage() {
  const [question, setQuestion] = useState<Question | null>(null)
  const [stats, setStats] = useState<VoteStats | null>(null)
  const [userStats, setUserStats] = useState({ streak: 0, lastVoteDate: null as string | null })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const q = await getYesterdayQuestion()
      setQuestion(q)
      if (q) {
        const s = await getVoteStats(q.id)
        setStats(s)
      }
      setUserStats(getUserStats())
      setLoading(false)
    }
    load()
  }, [])

  const majority = stats
    ? stats.a_count >= stats.b_count ? 'A' : 'B'
    : null

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 to-white flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-md flex flex-col gap-8">

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-indigo-700 tracking-tight">Yesterday&apos;s Split</h1>
            <p className="text-xs text-gray-400 mt-0.5">How did the crowd decide?</p>
          </div>
          <Link
            href="/"
            className="text-sm text-indigo-500 hover:text-indigo-700 font-medium transition-colors"
          >
            ← Today
          </Link>
        </div>

        {/* Stats strip */}
        {userStats.streak > 0 && (
          <div className="flex gap-3">
            <div className="flex-1 bg-white rounded-2xl border border-gray-100 p-4 text-center">
              <p className="text-2xl font-black text-amber-500">🔥 {userStats.streak}</p>
              <p className="text-xs text-gray-400 mt-1">Day streak</p>
            </div>
          </div>
        )}

        {/* Results card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex flex-col gap-6">
          {loading ? (
            <div className="py-10 flex justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-indigo-300 border-t-indigo-600 animate-spin" />
            </div>
          ) : !question || !stats ? (
            <div className="py-10 text-center text-gray-400">
              <p className="text-4xl mb-3">📊</p>
              <p>No results yet for yesterday.</p>
            </div>
          ) : (
            <>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">
                  {new Date(question.scheduled_date + 'T12:00:00').toLocaleDateString('en-US', {
                    weekday: 'long', month: 'long', day: 'numeric'
                  })}
                </p>
                <h2 className="text-xl font-bold text-gray-900 leading-snug">{question.question_text}</h2>
              </div>

              <div className="flex flex-col gap-3">
                <ResultBar
                  label={question.option_a}
                  percent={stats.a_percent}
                  count={stats.a_count}
                  isMajority={majority === 'A'}
                />
                <ResultBar
                  label={question.option_b}
                  percent={stats.b_percent}
                  count={stats.b_count}
                  isMajority={majority === 'B'}
                />
              </div>

              <div className="bg-indigo-50 rounded-2xl p-4 text-center">
                <p className="text-xs uppercase tracking-widest text-indigo-400 mb-1">Consensus Accuracy</p>
                <p className="text-3xl font-black text-indigo-700">{stats.prediction_accuracy}%</p>
                <p className="text-xs text-gray-400 mt-1">of voters predicted the majority correctly</p>
              </div>

              <p className="text-xs text-gray-400 text-center">{stats.total} total votes</p>
            </>
          )}
        </div>

      </div>
    </main>
  )
}
