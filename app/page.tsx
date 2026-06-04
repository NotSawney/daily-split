'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Question, VoteStats, getTodayQuestion, getVoteStats } from '@/lib/supabase'
import { hasVotedToday, getUserStats } from '@/lib/user'
import VoteFlow from '@/components/VoteFlow'
import ResultBar from '@/components/ResultBar'

export default function Home() {
  const [question, setQuestion] = useState<Question | null>(null)
  const [stats, setStats] = useState<VoteStats | null>(null)
  const [votedToday, setVotedToday] = useState(false)
  const [streak, setStreak] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const q = await getTodayQuestion()
      setQuestion(q)

      const alreadyVoted = hasVotedToday()
      setVotedToday(alreadyVoted)

      const { streak } = getUserStats()
      setStreak(streak)

      if (q && alreadyVoted) {
        const s = await getVoteStats(q.id)
        setStats(s)
      }

      setLoading(false)
    }
    load()
  }, [])

  async function handleVoteComplete() {
    setVotedToday(true)
    const { streak } = getUserStats()
    setStreak(streak)
    if (question) {
      const s = await getVoteStats(question.id)
      setStats(s)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 to-white flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-md flex flex-col gap-8">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-indigo-700 tracking-tight">Daily Split</h1>
            <p className="text-xs text-gray-400 mt-0.5">One question. Every day.</p>
          </div>
          <div className="flex items-center gap-3">
            {streak > 0 && (
              <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">
                <span className="text-base">🔥</span>
                <span className="text-sm font-bold text-amber-600">{streak}</span>
              </div>
            )}
            <Link
              href="/results"
              className="text-sm text-indigo-500 hover:text-indigo-700 font-medium transition-colors"
            >
              Yesterday →
            </Link>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex flex-col gap-6">
          {loading ? (
            <div className="py-10 flex justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-indigo-300 border-t-indigo-600 animate-spin" />
            </div>
          ) : !question ? (
            <div className="py-10 text-center text-gray-400">
              <p className="text-4xl mb-3">📭</p>
              <p>No question for today. Check back tomorrow!</p>
            </div>
          ) : (
            <>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </p>
                <h2 className="text-xl font-bold text-gray-900 leading-snug">{question.question_text}</h2>
              </div>

              {!votedToday ? (
                <VoteFlow question={question} onComplete={handleVoteComplete} />
              ) : stats ? (
                <div className="flex flex-col gap-4">
                  <p className="text-sm text-gray-500">You&apos;ve voted today. Here&apos;s the live split:</p>
                  <ResultBar
                    label={question.option_a}
                    percent={stats.a_percent}
                    count={stats.a_count}
                    isMajority={stats.a_count >= stats.b_count}
                  />
                  <ResultBar
                    label={question.option_b}
                    percent={stats.b_percent}
                    count={stats.b_count}
                    isMajority={stats.b_count > stats.a_count}
                  />
                  <p className="text-xs text-gray-400 text-center">{stats.total} votes so far</p>
                </div>
              ) : null}
            </>
          )}
        </div>

      </div>
    </main>
  )
}
