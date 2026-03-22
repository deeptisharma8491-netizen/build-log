'use client'

import { useEffect, useState } from 'react'
import { supabase, type BuildLog } from '@/lib/supabase'

function timeAgo(dateStr: string): string {
  const now = new Date()
  const date = new Date(dateStr)
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} day${days !== 1 ? 's' : ''} ago`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months} month${months !== 1 ? 's' : ''} ago`
  const years = Math.floor(months / 12)
  return `${years} year${years !== 1 ? 's' : ''} ago`
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function avatarColor(name: string): string {
  const colors = [
    'bg-violet-600',
    'bg-indigo-600',
    'bg-blue-600',
    'bg-cyan-600',
    'bg-teal-600',
    'bg-emerald-600',
    'bg-rose-600',
    'bg-orange-600',
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return colors[Math.abs(hash) % colors.length]
}

export default function Home() {
  const [logs, setLogs] = useState<BuildLog[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [projectLink, setProjectLink] = useState('')

  useEffect(() => {
    fetchLogs()
  }, [])

  async function fetchLogs() {
    setLoading(true)
    const { data, error } = await supabase
      .from('build_logs')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setError('Failed to load posts.')
    } else {
      setLogs(data || [])
    }
    setLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !description.trim()) return

    setSubmitting(true)
    setError(null)

    const { data, error } = await supabase
      .from('build_logs')
      .insert([
        {
          name: name.trim(),
          description: description.trim(),
          project_link: projectLink.trim() || null,
        },
      ])
      .select()
      .single()

    if (error) {
      setError('Failed to post. Please try again.')
    } else if (data) {
      setLogs((prev) => [data, ...prev])
      setName('')
      setDescription('')
      setProjectLink('')
    }

    setSubmitting(false)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f' }}>
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '48px 16px 80px' }}>
        {/* Header */}
        <div style={{ marginBottom: 40, textAlign: 'center' }}>
          <h1
            style={{
              fontSize: 32,
              fontWeight: 700,
              color: '#f1f5f9',
              letterSpacing: '-0.5px',
              marginBottom: 8,
            }}
          >
            🚀 Build Log
          </h1>
          <p style={{ color: '#64748b', fontSize: 15 }}>
            Share what you shipped. No login needed.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          style={{
            background: '#13131f',
            border: '1px solid #1e1e30',
            borderRadius: 16,
            padding: 24,
            marginBottom: 40,
          }}
        >
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', color: '#94a3b8', fontSize: 13, marginBottom: 6, fontWeight: 500 }}>
              Your name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Chen"
              required
              style={{
                width: '100%',
                background: '#0a0a0f',
                border: '1px solid #1e1e30',
                borderRadius: 10,
                padding: '10px 14px',
                color: '#e2e8f0',
                fontSize: 15,
                outline: 'none',
                transition: 'border-color 0.15s',
              }}
              onFocus={(e) => (e.target.style.borderColor = '#6366f1')}
              onBlur={(e) => (e.target.style.borderColor = '#1e1e30')}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', color: '#94a3b8', fontSize: 13, marginBottom: 6, fontWeight: 500 }}>
              What did you ship?
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what you built and shipped today..."
              required
              rows={3}
              style={{
                width: '100%',
                background: '#0a0a0f',
                border: '1px solid #1e1e30',
                borderRadius: 10,
                padding: '10px 14px',
                color: '#e2e8f0',
                fontSize: 15,
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'inherit',
                transition: 'border-color 0.15s',
              }}
              onFocus={(e) => (e.target.style.borderColor = '#6366f1')}
              onBlur={(e) => (e.target.style.borderColor = '#1e1e30')}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', color: '#94a3b8', fontSize: 13, marginBottom: 6, fontWeight: 500 }}>
              Project link <span style={{ color: '#475569' }}>(optional)</span>
            </label>
            <input
              type="url"
              value={projectLink}
              onChange={(e) => setProjectLink(e.target.value)}
              placeholder="https://..."
              style={{
                width: '100%',
                background: '#0a0a0f',
                border: '1px solid #1e1e30',
                borderRadius: 10,
                padding: '10px 14px',
                color: '#e2e8f0',
                fontSize: 15,
                outline: 'none',
                transition: 'border-color 0.15s',
              }}
              onFocus={(e) => (e.target.style.borderColor = '#6366f1')}
              onBlur={(e) => (e.target.style.borderColor = '#1e1e30')}
            />
          </div>

          {error && (
            <p style={{ color: '#f87171', fontSize: 14, marginBottom: 14 }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting || !name.trim() || !description.trim()}
            style={{
              width: '100%',
              background: submitting || !name.trim() || !description.trim() ? '#2d2d4a' : '#6366f1',
              color: submitting || !name.trim() || !description.trim() ? '#4a4a6a' : '#fff',
              border: 'none',
              borderRadius: 10,
              padding: '12px 20px',
              fontSize: 15,
              fontWeight: 600,
              cursor: submitting || !name.trim() || !description.trim() ? 'not-allowed' : 'pointer',
              transition: 'background 0.15s',
            }}
          >
            {submitting ? 'Posting...' : 'Ship it 🚀'}
          </button>
        </form>

        {/* Feed */}
        <div>
          <h2 style={{ color: '#475569', fontSize: 13, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 20 }}>
            {loading ? 'Loading...' : `${logs.length} ship${logs.length !== 1 ? 's' : ''}`}
          </h2>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  style={{
                    background: '#13131f',
                    border: '1px solid #1e1e30',
                    borderRadius: 16,
                    padding: 20,
                    opacity: 0.5,
                    height: 100,
                  }}
                />
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                color: '#475569',
                padding: '60px 20px',
                background: '#13131f',
                border: '1px solid #1e1e30',
                borderRadius: 16,
              }}
            >
              <div style={{ fontSize: 40, marginBottom: 12 }}>🛸</div>
              <p style={{ fontSize: 16 }}>No ships yet. Be the first!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {logs.map((log) => (
                <div
                  key={log.id}
                  style={{
                    background: '#13131f',
                    border: '1px solid #1e1e30',
                    borderRadius: 16,
                    padding: 20,
                    transition: 'border-color 0.15s',
                  }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = '#2d2d4a')}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = '#1e1e30')}
                >
                  <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                    {/* Avatar */}
                    <div
                      className={avatarColor(log.name)}
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 14,
                        fontWeight: 700,
                        color: '#fff',
                        letterSpacing: '0.5px',
                      }}
                    >
                      {getInitials(log.name)}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      {/* Name + time */}
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                        <span style={{ fontWeight: 700, color: '#f1f5f9', fontSize: 15 }}>
                          {log.name}
                        </span>
                        <span style={{ color: '#475569', fontSize: 13 }}>
                          {timeAgo(log.created_at)}
                        </span>
                      </div>

                      {/* Description */}
                      <p style={{ color: '#cbd5e1', fontSize: 15, lineHeight: 1.6, margin: 0 }}>
                        {log.description}
                      </p>

                      {/* Project link */}
                      {log.project_link && (
                        <a
                          href={log.project_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            marginTop: 10,
                            color: '#818cf8',
                            fontSize: 14,
                            fontWeight: 500,
                            textDecoration: 'none',
                          }}
                          onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = '#a5b4fc')}
                          onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = '#818cf8')}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                            <polyline points="15 3 21 3 21 9" />
                            <line x1="10" y1="14" x2="21" y2="3" />
                          </svg>
                          View Project
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
