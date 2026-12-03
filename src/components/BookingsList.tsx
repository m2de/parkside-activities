import { useState } from 'react'

export interface Booking {
  id: number
  guest_name: string
  party_size: number
  status: string
  created_at: string
  activity: string
  start_time: string
}

interface Props {
  bookings: Booking[]
}

interface FilterOption {
  value: string
  count: number
}

const ALL = ''

function formatCreatedAt(value: string): string {
  const date = new Date(value)
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function normaliseStatus(status: string): string {
  return status.toLowerCase()
}

// Distinct values with how many of the day's bookings have each, sorted by name.
function optionsFrom(values: string[]): FilterOption[] {
  const counts = new Map<string, number>()
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => a.value.localeCompare(b.value))
}

function pluralBookings(count: number): string {
  return count === 1 ? '1 booking' : `${count} bookings`
}

export default function BookingsList({ bookings }: Props) {
  const [activityFilter, setActivityFilter] = useState(ALL)
  const [statusFilter, setStatusFilter] = useState(ALL)

  const activityOptions = optionsFrom(bookings.map((b) => b.activity))
  const statusOptions = optionsFrom(bookings.map((b) => normaliseStatus(b.status)))

  // Ignore a selection that isn't in today's data (e.g. after the day's bookings change).
  const activity = activityOptions.some((o) => o.value === activityFilter) ? activityFilter : ALL
  const status = statusOptions.some((o) => o.value === statusFilter) ? statusFilter : ALL
  const filtersActive = activity !== ALL || status !== ALL

  const visible = bookings.filter(
    (b) =>
      (activity === ALL || b.activity === activity) &&
      (status === ALL || normaliseStatus(b.status) === status)
  )

  function clearFilters() {
    setActivityFilter(ALL)
    setStatusFilter(ALL)
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Bookings</h2>
        <p className="filter-count" aria-live="polite">
          {filtersActive
            ? `Showing ${visible.length} of ${pluralBookings(bookings.length)}`
            : pluralBookings(bookings.length)}
        </p>
      </div>

      {bookings.length > 0 && (
        <div className="filter-bar">
          <label className={`filter${activity !== ALL ? ' filter-active' : ''}`}>
            <span className="filter-label">Activity</span>
            <select value={activity} onChange={(e) => setActivityFilter(e.target.value)}>
              <option value={ALL}>All activities</option>
              {activityOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.value} ({o.count})
                </option>
              ))}
            </select>
          </label>
          <label className={`filter${status !== ALL ? ' filter-active' : ''}`}>
            <span className="filter-label">Status</span>
            <select value={status} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value={ALL}>All statuses</option>
              {statusOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.value} ({o.count})
                </option>
              ))}
            </select>
          </label>
          {filtersActive && (
            <button type="button" className="clear-filters" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="filter-empty">
          {filtersActive ? (
            <>
              <p>No bookings match these filters.</p>
              <button type="button" className="clear-filters" onClick={clearFilters}>
                Clear filters
              </button>
            </>
          ) : (
            <p>No bookings for this day.</p>
          )}
        </div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Guest</th>
              <th>Activity</th>
              <th>Time</th>
              <th>Party</th>
              <th>Status</th>
              <th>Booked</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((booking) => (
              <tr key={booking.id}>
                <td>{booking.guest_name}</td>
                <td>{booking.activity}</td>
                <td>{booking.start_time}</td>
                <td>{booking.party_size}</td>
                <td>{normaliseStatus(booking.status)}</td>
                <td>{formatCreatedAt(booking.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
