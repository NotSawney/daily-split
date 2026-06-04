'use client'

import { useState } from 'react'
import { Question, submitVote } from '@/lib/supabase'
import { getAnonymousId, recordVote } from '@/lib/user'

type Step = 'pick' | 'predict' | 'done'

type Props = {
  question: Question
  onComplete: () => void
}

export default function VoteFlow({ question, onComplete }: Props) {
  const [step, setStep] = useState<Step>('pick')
  const [choice, setChoice] = useState<'A' | 'B' | null>(null)
  const [prediction, setPrediction] = useState<'A' | 'B' | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(pred: 'A' | 'B') {
    if (!choice) return
    setPrediction(pred)
    setSubmitting(true)

    const anonymousId = getAnonymousId()
    const { error } = await submitVote(question.id, choice, pred, anonymousId)

    if (error) {
      setError('Already voted today, or something went wrong.')
      setSubmitting(false)
      return
    }

    recordVote()
    setStep('done')
    setSubmitting(false)
    setTimeout(onComplete, 1200)
  }

  const optionClass = (selected: boolean) =>
    `w-full py-4 px-6 rounded-2xl border-2 text-left font-semibold text-lg transition-all duration-150 ${
      selected
        ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
        : 'border-gray-200 bg-white text-gray-800 hover:border-indigo-300 hover:bg-indigo-50/40'
    }`

  if (step === 'done') {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <span className="text-5xl">✓</span>
        <p className="text-xl font-bold text-indigo-700">Vote locked in!</p>
        <p className="text-gray-500 text-sm">Results tomorrow.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {step === 'pick' && (
        <>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-2">Step 1 of 2</p>
            <p className="text-gray-600">What&apos;s your take?</p>
          </div>
          <div className="flex flex-col gap-3">
            <button className={optionClass(choice === 'A')} onClick={() => setChoice('A')}>
              {question.option_a}
            </button>
            <button className={optionClass(choice === 'B')} onClick={() => setChoice('B')}>
              {question.option_b}
            </button>
          </div>
          <button
            disabled={!choice}
            onClick={() => setStep('predict')}
            className="w-full py-3 rounded-2xl bg-indigo-600 text-white font-semibold text-lg disabled:opacity-40 hover:bg-indigo-700 transition-colors"
          >
            Next →
          </button>
        </>
      )}

      {step === 'predict' && (
        <>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-2">Step 2 of 2</p>
            <p className="text-gray-600">What will <span className="font-semibold text-gray-800">most people</span> pick?</p>
          </div>
          <div className="flex flex-col gap-3">
            <button
              className={optionClass(prediction === 'A')}
              onClick={() => handleSubmit('A')}
              disabled={submitting}
            >
              {question.option_a}
            </button>
            <button
              className={optionClass(prediction === 'B')}
              onClick={() => handleSubmit('B')}
              disabled={submitting}
            >
              {question.option_b}
            </button>
          </div>
          <button
            onClick={() => setStep('pick')}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            ← Back
          </button>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        </>
      )}
    </div>
  )
}
