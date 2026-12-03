import { formatBookedAt, formatStatus, isCancelled } from './bookingFormat'

export interface SessionSummary {
  id: number
  activity: string
  date: string
  start_time: string
  duration_minutes: number
  capacity: number
}

export interface SessionBooking {
  id: number
  guest_name: string
  party_size: number
  status: string
  created_at: string
}

export interface SessionDetailData {
  session: SessionSummary
  bookings: SessionBooking[]
}

interface Props {
  detail: SessionDetailData
}

function formatDate(value: string): string {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function SessionDetail({ detail }: Props) {
  const { session, bookings } = detail

  return (
    <>
      <div className="panel">
        <h2>{session.activity}</h2>
        <dl className="session-facts">
          <div>
            <dt>Date</dt>
            <dd>{formatDate(session.date)}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{session.start_time}</dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd>{session.duration_minutes} min</dd>
          </div>
          <div>
            <dt>Capacity</dt>
            <dd>{session.capacity}</dd>
          </div>
        </dl>
      </div>

      <div className="panel">
        <h2>Bookings</h2>
        {bookings.length === 0 ? (
          <p className="empty-state">No bookings for this session yet.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Guest</th>
                <th>Party</th>
                <th>Status</th>
                <th>Booked</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => {
                const cancelled = isCancelled(booking.status)
                return (
                  <tr key={booking.id} className={cancelled ? 'is-cancelled' : undefined}>
                    <td className="guest-name">{booking.guest_name}</td>
                    <td>{booking.party_size}</td>
                    <td>
                      <span className={`status-badge${cancelled ? ' status-badge-cancelled' : ''}`}>
                        {formatStatus(booking.status)}
                      </span>
                    </td>
                    <td>{formatBookedAt(booking.created_at)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
