export function formatLocalDateForApi(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return ''
  }

  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function parseDateInput(value) {
  if (!value || typeof value !== 'string') {
    return null
  }

  const [year, month, day] = value.split('-').map(Number)
  if (!year || !month || !day) {
    return null
  }

  return new Date(year, month - 1, day)
}

export function formatDisplayDate(value, options = {}) {
  const date = value instanceof Date ? value : parseDateInput(value)
  if (!date) return 'Unknown date'

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(date)
}

export function formatDisplayDateRange(fromValue, toValue) {
  if (!fromValue && !toValue) return 'Unknown range'
  if (!toValue || fromValue === toValue) return formatDisplayDate(fromValue)
  return `${formatDisplayDate(fromValue)} -> ${formatDisplayDate(toValue)}`
}

const chatTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  hourCycle: 'h12',
})

export function formatMessageTime(value) {
  if (typeof value !== 'string') return 'Time unavailable'
  // Preserve explicit Supabase offsets. Legacy UTC strings may omit the zone.
  const iso = value.trim().replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00')
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(iso)) return 'Time unavailable'
  const instant = Date.parse(/(Z|[+-]\d{2}:?\d{2})$/i.test(iso) ? iso : iso + 'Z')
  if (!Number.isFinite(instant)) return 'Time unavailable'
  return chatTime.format(instant).replace(/am|pm/i, period => period.toUpperCase()) + ' IST'
}
