import { t } from '@/commons/i18n/i18n'

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

function pad(value: number): string {
  return value < 10 ? `0${value}` : String(value)
}

function formatTime(date: Date, use24Hour: boolean): string {
  if (use24Hour) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`
  }

  const hours = date.getHours()
  const period = hours >= 12 ? 'PM' : 'AM'
  const hour12 = hours % 12 || 12

  return `${pad(hour12)}:${pad(date.getMinutes())} ${period}`
}

function formatScheduledDate(date: Date): string {
  return `${date.getDate()} ${MONTH_LABELS[date.getMonth()]}, `
}

export function formatScheduledAtText(
  scheduleTimestamp: number,
  use24Hour: boolean,
): string {
  const date = new Date(scheduleTimestamp * 1000)
  const formattedDate = `${formatScheduledDate(date)}${formatTime(date, use24Hour)}`

  return t('MAILSCHEDULEDMESSAGES/INFO_SENDING_SCHEDULED_FOR', {
    DATA: formattedDate,
  })
}
