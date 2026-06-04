'use client'

import { useEffect, useState } from 'react'
import { supabase, Question } from '@/lib/supabase'

type FormState = {
  question_text: string
  option_a: string
  option_b: string
  scheduled_date: string
}

const emptyForm: FormState = { question_text: '', option_a: '', option_b: '', scheduled_date: '' }

export default function AdminPage() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [form, setForm] = useState<FormState>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'ok' | 'err' } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchQuestions() }, [])

  async function fetchQuestions() {
    const { data } = await supabase
      .from('questions')
      .select('*')
      .order('scheduled_date', { ascending: false })
    setQuestions(data ?? [])
    setLoading(false)
  }

  function notify(text: string, type: 'ok' | 'err') {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 3000)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    if (editingId) {
      const { error } = await supabase.from('questions').update(form).eq('id', editingId)
      if (error) notify(error.message, 'err')
      else { notify('Question updated.', 'ok'); setEditingId(null); setForm(emptyForm) }
    } else {
      const { error } = await supabase.from('questions').insert(form)
      if (error) notify(error.message, 'err')
      else { notify('Question added.', 'ok'); setForm(emptyForm) }
    }

    setSaving(false)
    fetchQuestions()
  }

  function startEdit(q: Question) {
    setEditingId(q.id)
    setForm({ question_text: q.question_text, option_a: q.option_a, option_b: q.option_b, scheduled_date: q.scheduled_date })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this question?')) return
    const { error } = await supabase.from('questions').delete().eq('id', id)
    if (error) notify(error.message, 'err')
    else { notify('Deleted.', 'ok'); fetchQuestions() }
  }

  const inputClass = 'w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition'

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-2xl mx-auto flex flex-col gap-8">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Admin</h1>
          <p className="text-sm text-gray-400">Manage daily questions</p>
        </div>

        {message && (
          <div className={`rounded-xl px-4 py-3 text-sm font-medium ${
            message.type === 'ok' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}>
            {message.text}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col gap-4">
          <h2 className="font-semibold text-gray-800">{editingId ? 'Edit question' : 'Add question'}</h2>
          <input
            className={inputClass}
            placeholder="Question text"
            value={form.question_text}
            onChange={e => setForm(f => ({ ...f, question_text: e.target.value }))}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              className={inputClass}
              placeholder="Option A"
              value={form.option_a}
              onChange={e => setForm(f => ({ ...f, option_a: e.target.value }))}
              required
            />
            <input
              className={inputClass}
              placeholder="Option B"
              value={form.option_b}
              onChange={e => setForm(f => ({ ...f, option_b: e.target.value }))}
              required
            />
          </div>
          <input
            type="date"
            className={inputClass}
            value={form.scheduled_date}
            onChange={e => setForm(f => ({ ...f, scheduled_date: e.target.value }))}
            required
          />
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 disabled:opacity-40 transition-colors"
            >
              {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add question'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => { setEditingId(null); setForm(emptyForm) }}
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Questions list */}
        <div className="flex flex-col gap-3">
          <h2 className="font-semibold text-gray-700 text-sm uppercase tracking-widest">Scheduled questions</h2>
          {loading ? (
            <div className="text-center py-8 text-gray-400">Loading…</div>
          ) : questions.length === 0 ? (
            <div className="text-center py-8 text-gray-400">No questions yet.</div>
          ) : questions.map(q => (
            <div key={q.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1 min-w-0">
                <p className="text-xs text-indigo-500 font-medium">{q.scheduled_date}</p>
                <p className="font-semibold text-gray-900 text-sm truncate">{q.question_text}</p>
                <p className="text-xs text-gray-400">{q.option_a} / {q.option_b}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => startEdit(q)}
                  className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(q.id)}
                  className="text-xs px-3 py-1.5 rounded-lg border border-red-100 text-red-500 hover:bg-red-50 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}