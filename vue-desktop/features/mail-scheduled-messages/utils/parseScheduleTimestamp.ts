export function parseScheduleTimestamp(raw: unknown): number {
  if (!Array.isArray(raw)) {
    return 0
  }

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') {
      continue
    }

    const value = (entry as Record<string, unknown>).ScheduleTimestamp

    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
      return value
    }

    if (typeof value === 'string' && value.length > 0) {
      const parsed = Number(value)

      if (Number.isFinite(parsed) && parsed > 0) {
        return parsed
      }
    }
  }

  return 0
}
