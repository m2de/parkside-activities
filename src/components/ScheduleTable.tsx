export interface ScheduleSession {
  id: number
  activity: string
  start_time: string
  duration_minutes: number
  capacity: number
  bookings: number
}

interface Props {
  sessions: ScheduleSession[]
  onSelectSession: (id: number) => void
}

export default function ScheduleTable({ sessions, onSelectSession }: Props) {
  return (
    <div className="panel">
      <table className="data-table">
        <thead>
          <tr>
            <th>Time</th>
            <th>Activity</th>
            <th>Duration</th>
            <th>Capacity</th>
            <th>Bookings</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map((session) => (
            <tr
              key={session.id}
              className="clickable-row"
              onClick={() => onSelectSession(session.id)}
            >
              <td>{session.start_time}</td>
              <td>
                {/* A real button so the row can be opened from the keyboard too. */}
                <button
                  type="button"
                  className="link-button"
                  onClick={(event) => {
                    event.stopPropagation()
                    onSelectSession(session.id)
                  }}
                >
                  {session.activity}
                </button>
              </td>
              <td>{session.duration_minutes} min</td>
              <td>{session.capacity}</td>
              <td>{session.bookings}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
