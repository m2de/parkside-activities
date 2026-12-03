import { useCallback, useEffect, useState } from 'react'
import StatCards, { type Stats } from './components/StatCards'
import ScheduleTable, { type ScheduleSession } from './components/ScheduleTable'
import ActivityTotals, { type ActivityTotal } from './components/ActivityTotals'
import BookingsList, { type Booking } from './components/BookingsList'
import SessionDetail, { type SessionDetailData } from './components/SessionDetail'

function todayLocal(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Handy for checking a specific day: ?date=2026-09-06
function initialDate(): string {
  const fromUrl = new URLSearchParams(window.location.search).get('date')
  return fromUrl && /^\d{4}-\d{2}-\d{2}$/.test(fromUrl) ? fromUrl : todayLocal()
}

// The open session lives in the URL (?session=42) so it survives a reload and
// the browser's back button returns to the schedule.
function sessionIdFromUrl(): number | null {
  const fromUrl = new URLSearchParams(window.location.search).get('session')
  return fromUrl && /^\d+$/.test(fromUrl) ? Number(fromUrl) : null
}

function urlWithSession(sessionId: number | null): string {
  const url = new URL(window.location.href)
  if (sessionId === null) {
    url.searchParams.delete('session')
  } else {
    url.searchParams.set('session', String(sessionId))
  }
  return `${url.pathname}${url.search}${url.hash}`
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Request to ${url} failed with status ${response.status}`)
  }
  return response.json()
}

export default function App() {
  const [date] = useState(initialDate)
  const [stats, setStats] = useState<Stats | null>(null)
  const [schedule, setSchedule] = useState<ScheduleSession[] | null>(null)
  const [activities, setActivities] = useState<ActivityTotal[] | null>(null)
  const [bookings, setBookings] = useState<Booking[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(sessionIdFromUrl)
  const [sessionDetail, setSessionDetail] = useState<SessionDetailData | null>(null)
  const [sessionError, setSessionError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([
      getJson<Stats>(`/api/stats?date=${date}`),
      getJson<ScheduleSession[]>(`/api/schedule?date=${date}`),
      getJson<ActivityTotal[]>(`/api/activities?date=${date}`),
      getJson<Booking[]>(`/api/bookings?date=${date}`),
    ])
      .then(([statsData, scheduleData, activitiesData, bookingsData]) => {
        setStats(statsData)
        setSchedule(scheduleData)
        setActivities(activitiesData)
        setBookings(bookingsData)
      })
      .catch((err: Error) => {
        setError(err.message)
      })
  }, [date])

  useEffect(() => {
    const onPopState = () => setSelectedSessionId(sessionIdFromUrl())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    setSessionDetail(null)
    setSessionError(null)
    if (selectedSessionId === null) return

    let cancelled = false
    getJson<SessionDetailData>(`/api/sessions/${selectedSessionId}`)
      .then((data) => {
        if (!cancelled) setSessionDetail(data)
      })
      .catch((err: Error) => {
        if (!cancelled) setSessionError(err.message)
      })
    return () => {
      cancelled = true
    }
  }, [selectedSessionId])

  const openSession = useCallback((id: number) => {
    window.history.pushState({ openedFromSchedule: true }, '', urlWithSession(id))
    setSelectedSessionId(id)
    window.scrollTo(0, 0)
  }, [])

  const backToSchedule = useCallback(() => {
    if (window.history.state?.openedFromSchedule) {
      // Opened by clicking the schedule: step back so the history stays tidy.
      window.history.back()
    } else {
      // Landed straight on a session link: drop the session from the URL.
      window.history.replaceState(null, '', urlWithSession(null))
      setSelectedSessionId(null)
    }
  }, [])

  if (selectedSessionId !== null) {
    return (
      <div className="container">
        <h1>Parkside Activities</h1>
        <p className="subtitle">Session detail</p>
        <button type="button" className="back-button" onClick={backToSchedule}>
          ← Back to schedule
        </button>
        {sessionError ? (
          <p>Something went wrong loading this session: {sessionError}</p>
        ) : sessionDetail ? (
          <SessionDetail detail={sessionDetail} />
        ) : (
          <p>Loading…</p>
        )}
      </div>
    )
  }

  if (error) {
    return (
      <div className="container">
        <h1>Parkside Activities</h1>
        <p>Something went wrong loading the dashboard: {error}</p>
      </div>
    )
  }

  if (!stats || !schedule || !activities || !bookings) {
    return (
      <div className="container">
        <h1>Parkside Activities</h1>
        <p>Loading…</p>
      </div>
    )
  }

  return (
    <div className="container">
      <h1>Parkside Activities</h1>
      <p className="subtitle">{date}</p>
      <StatCards stats={stats} />
      <ScheduleTable sessions={schedule} onSelectSession={openSession} />
      <ActivityTotals activities={activities} />
      <BookingsList bookings={bookings} />
    </div>
  )
}
