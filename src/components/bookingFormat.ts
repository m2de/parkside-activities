// Shared presentation helpers for booking rows, so every table that lists
// bookings shows status and booked-at times the same way.

export function isCancelled(status: string): boolean {
  return status.toLowerCase() === 'cancelled'
}

// Status as shown in tables: lower-case, matching the main bookings list.
export function formatStatus(status: string): string {
  return status.toLowerCase()
}

// e.g. "28 Nov 2026, 14:05" in the viewer's local time.
export function formatBookedAt(value: string): string {
  const date = new Date(value)
  const day = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  return `${day}, ${time}`
}
