import { useEffect, useState } from 'react'
import StatCards, { type Stats } from './components/StatCards'
import ScheduleTable, { type ScheduleSession } from './components/ScheduleTable'
import ActivityTotals, { type ActivityTotal } from './components/ActivityTotals'
import BookingsList, { type Booking } from './components/BookingsList'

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

// '2026-12-12' -> 'Saturday 12 December 2026'. Parsed at midday local time so
// the weekday can't slip a day either side of a timezone boundary.
function formatLongDate(isoDate: string): string {
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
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

  const longDate = formatLongDate(date)

  // Some days at Parkside genuinely have nothing on. Say so plainly rather
  // than showing a row of zeros and empty tables, which reads as lost data.
  if (schedule.length === 0) {
    return (
      <div className="container">
        <h1>Parkside Activities</h1>
        <p className="subtitle">{longDate}</p>
        <div className="panel empty-state">
          <h2>Nothing scheduled for {longDate}</h2>
          <p>
            There are no activity sessions on this date, so there are no bookings or totals to
            show. This isn't an error — it's simply a day with nothing on.
          </p>
        </div>
      </div>
    )
  }

  const sessionWord = schedule.length === 1 ? 'session' : 'sessions'

  return (
    <div className="container">
      <h1>Parkside Activities</h1>
      <p className="subtitle">{longDate}</p>
      {bookings.length === 0 && (
        <div className="notice">
          <strong>A quiet day.</strong> {schedule.length} {sessionWord} scheduled for {longDate},
          but no one has booked yet.
        </div>
      )}
      <StatCards stats={stats} />
      <ScheduleTable sessions={schedule} />
      <ActivityTotals activities={activities} />
      <BookingsList bookings={bookings} />
    </div>
  )
}
