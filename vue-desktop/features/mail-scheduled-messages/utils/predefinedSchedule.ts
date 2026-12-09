import type { PredefinedScheduleItem } from '@/commons/store'

export interface PredefinedScheduleOption {
  leftLabel: string
  rightLabel: string
  unix: number
}

const DAY_NAMES = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const

function parsePredefinedHour(hour: string): number {
  const trimmed = hour.trim().toLowerCase()
  let parsed = Number.parseInt(trimmed, 10)

  if (Number.isNaN(parsed)) {
    parsed = 8
  }

  if (parsed <= 12 && trimmed.includes('pm') && parsed < 12) {
    parsed += 12
  }

  return parsed
}

function getPredefinedMoment(item: PredefinedScheduleItem, hour: number): Date {
  const now = new Date()
  const dayOfWeek = item.DayOfWeek.toLowerCase()

  if (dayOfWeek === 'today') {
    const date = new Date(now)
    date.setHours(hour, 0, 0, 0)
    return date
  }

  if (dayOfWeek === 'tomorrow') {
    const date = new Date(now)
    date.setDate(date.getDate() + 1)
    date.setHours(hour, 0, 0, 0)
    return date
  }

  const targetDay = DAY_NAMES.indexOf(dayOfWeek as (typeof DAY_NAMES)[number])
  const date = new Date(now)
  date.setHours(hour, 0, 0, 0)

  if (targetDay >= 0) {
    let daysUntil = targetDay - date.getDay()

    if (daysUntil <= 0) {
      daysUntil += 7
    }

    date.setDate(date.getDate() + daysUntil)
  }

  return date
}

function formatTime(date: Date, use24Hour: boolean): string {
  const hours = date.getHours()
  const minutes = date.getMinutes()

  if (use24Hour) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
  }

  const period = hours >= 12 ? 'PM' : 'AM'
  const hour12 = hours % 12 || 12

  return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`
}

function formatRightLabel(date: Date, use24Hour: boolean): string {
  return `${date.getDate()} ${date.toLocaleString('en-US', { month: 'short' })}, ${formatTime(date, use24Hour)}`
}

export function buildPredefinedScheduleOptions(
  items: PredefinedScheduleItem[],
  use24Hour: boolean,
  labels: {
    today: string
    tomorrow: string
    days: string[]
    night: string
    morning: string
    afternoon: string
    evening: string
  },
): PredefinedScheduleOption[] {
  const nowUnix = Math.floor(Date.now() / 1000)
  const options: PredefinedScheduleOption[] = []

  for (const item of items) {
    const hour = parsePredefinedHour(item.Hour)
    const date = getPredefinedMoment(item, hour)
    const unix = Math.floor(date.getTime() / 1000)

    if (unix <= nowUnix) {
      continue
    }

    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    let leftLabel = labels.days[date.getDay()] ?? ''

    if (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    ) {
      leftLabel = labels.today
    } else if (
      date.getFullYear() === tomorrow.getFullYear() &&
      date.getMonth() === tomorrow.getMonth() &&
      date.getDate() === tomorrow.getDate()
    ) {
      leftLabel = labels.tomorrow
    }

    if (hour >= 0 && hour <= 3) {
      leftLabel = `${leftLabel} ${labels.night}`.trim()
    } else if (hour >= 4 && hour <= 11) {
      leftLabel = `${leftLabel} ${labels.morning}`.trim()
    } else if (hour >= 12 && hour <= 16) {
      leftLabel = `${leftLabel} ${labels.afternoon}`.trim()
    } else if (hour >= 17 && hour <= 23) {
      leftLabel = `${leftLabel} ${labels.evening}`.trim()
    }

    if (!options.some((option) => option.unix === unix)) {
      options.push({
        leftLabel,
        rightLabel: formatRightLabel(date, use24Hour),
        unix,
      })
    }
  }

  return options.sort((left, right) => left.unix - right.unix)
}

export function buildHalfHourTimeOptions(use24Hour: boolean): string[] {
  const options: string[] = []

  for (let hour = 0; hour < 24; hour += 1) {
    for (const minute of [0, 30]) {
      const date = new Date()
      date.setHours(hour, minute, 0, 0)
      options.push(formatTime(date, use24Hour))
    }
  }

  return options
}

export function resolveScheduleUnix(
  dateValue: string,
  timeValue: string,
  dateFormat: string,
  use24Hour: boolean,
): number {
  if (dateValue.trim() === '') {
    return 0
  }

  const date = parseClientDateForSchedule(dateValue, dateFormat)

  if (!date) {
    return 0
  }

  const parsedTime = parseTimeValue(timeValue, use24Hour)

  if (parsedTime) {
    date.setHours(parsedTime.hours, parsedTime.minutes, 0, 0)
  } else {
    date.setHours(8, 0, 0, 0)
  }

  return Math.floor(date.getTime() / 1000)
}

function parseTimeValue(
  value: string,
  use24Hour: boolean,
): { hours: number; minutes: number } | null {
  const trimmed = value.trim()

  if (trimmed === '') {
    return null
  }

  if (use24Hour) {
    const match = /^(\d{1,2}):(\d{2})$/.exec(trimmed)

    if (!match) {
      return null
    }

    return {
      hours: Number.parseInt(match[1]!, 10),
      minutes: Number.parseInt(match[2]!, 10),
    }
  }

  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(trimmed)

  if (!match) {
    return null
  }

  let hours = Number.parseInt(match[1]!, 10)
  const minutes = Number.parseInt(match[2]!, 10)
  const period = match[3]!.toUpperCase()

  if (period === 'PM' && hours < 12) {
    hours += 12
  }

  if (period === 'AM' && hours === 12) {
    hours = 0
  }

  return { hours, minutes }
}

function parseClientDateForSchedule(value: string, dateFormat: string): Date | null {
  const trimmed = value.trim()

  if (trimmed === '') {
    return null
  }

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed)

  if (isoMatch) {
    return new Date(
      Number.parseInt(isoMatch[1]!, 10),
      Number.parseInt(isoMatch[2]!, 10) - 1,
      Number.parseInt(isoMatch[3]!, 10),
    )
  }

  const separator = dateFormat.includes('/') ? '/' : dateFormat.includes('.') ? '.' : '-'
  const formatParts = dateFormat.split(separator)
  const valueParts = trimmed.split(separator)

  if (formatParts.length !== valueParts.length) {
    const parsed = Date.parse(trimmed)
    return Number.isNaN(parsed) ? null : new Date(parsed)
  }

  let year = 0
  let month = 0
  let day = 0

  for (let index = 0; index < formatParts.length; index += 1) {
    const token = formatParts[index]!.toUpperCase()
    const part = Number.parseInt(valueParts[index]!, 10)

    if (Number.isNaN(part)) {
      return null
    }

    if (token.includes('Y')) {
      year = part
    } else if (token.includes('M')) {
      month = part
    } else if (token.includes('D')) {
      day = part
    }
  }

  if (year < 100) {
    year += 2000
  }

  return new Date(year, month - 1, day)
}
