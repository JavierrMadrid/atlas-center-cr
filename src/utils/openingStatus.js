const DAY_INDEX_BY_NAME = {
  domingo: 0,
  lunes: 1,
  martes: 2,
  miercoles: 3,
  jueves: 4,
  viernes: 5,
  sabado: 6,
}

const DAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const SHORT_DAY_NAMES = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']

const normalizeText = (value) =>
  typeof value === 'string'
    ? value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[–—]/g, '-')
        .replace(/\s+/g, ' ')
        .trim()
    : ''

const parseDaySegment = (segment) => {
  const cleaned = segment.replace(/^de\s+/, '').trim()

  if (!cleaned) {
    return []
  }

  const rangeMatch = cleaned.match(/^([a-z]+)\s*(?:-|\ba\b)\s*([a-z]+)$/)

  if (rangeMatch) {
    const from = DAY_INDEX_BY_NAME[rangeMatch[1]]
    const to = DAY_INDEX_BY_NAME[rangeMatch[2]]

    if (from === undefined || to === undefined) {
      return []
    }

    const days = []
    let index = from

    // Recorre como máximo una semana para cubrir rangos que den la vuelta.
    for (let step = 0; step < 7; step += 1) {
      days.push(index)

      if (index === to) {
        break
      }

      index = index === 6 ? 0 : index + 1
    }

    return days
  }

  if (/^[a-z]+$/.test(cleaned) && DAY_INDEX_BY_NAME[cleaned] !== undefined) {
    return [DAY_INDEX_BY_NAME[cleaned]]
  }

  return []
}

const parseDays = (value) => {
  const normalized = normalizeText(value)

  if (!normalized) {
    return []
  }

  const segments = normalized.replace(/\s+(?:y|e)\s+/g, ',').split(/[,;]/)
  const days = new Set()

  segments.forEach((segment) => {
    parseDaySegment(segment).forEach((day) => days.add(day))
  })

  return [...days]
}

const toMinutes = (hour, minute) => {
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) {
    return null
  }

  if (hour < 0 || hour > 24 || minute < 0 || minute > 59) {
    return null
  }

  if (hour === 24 && minute !== 0) {
    return null
  }

  return hour * 60 + minute
}

const parseHours = (value) => {
  const normalized = normalizeText(value)

  if (!normalized) {
    return []
  }

  const rangeRegex = /(\d{1,2})\s*[:.]\s*(\d{2})\s*(?:-|\ba\b)\s*(\d{1,2})\s*[:.]\s*(\d{2})/g
  const ranges = []
  let match = rangeRegex.exec(normalized)

  while (match !== null) {
    const start = toMinutes(Number(match[1]), Number(match[2]))
    const end = toMinutes(Number(match[3]), Number(match[4]))

    if (start !== null && end !== null && start < 1440 && end <= 1440 && start < end) {
      ranges.push({ start, end })
    }

    match = rangeRegex.exec(normalized)
  }

  return ranges
}

const formatTime = (minutes) => {
  const normalized = minutes % 1440
  const hour = Math.floor(normalized / 60)
  const minute = normalized % 60

  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

const parseSchedule = (schedule) => {
  if (!Array.isArray(schedule)) {
    return null
  }

  const dayRanges = Array.from({ length: 7 }, () => [])
  let parsedEntries = 0

  schedule.forEach((entry) => {
    if (!entry || typeof entry !== 'object') {
      return
    }

    const days = parseDays(entry.day)
    const ranges = parseHours(entry.hours)

    if (!days.length || !ranges.length) {
      return
    }

    parsedEntries += 1
    days.forEach((day) => {
      dayRanges[day].push(...ranges)
    })
  })

  if (!parsedEntries) {
    return null
  }

  dayRanges.forEach((ranges) => ranges.sort((a, b) => a.start - b.start || a.end - b.end))

  return dayRanges
}

/**
 * Devuelve el estado de apertura para `schedule` (entradas `{ day, hours }`) en
 * la fecha indicada. Usa el día y la hora locales del Date recibido.
 *
 * · Abierto: `{ open: true, label, closingTime, nextOpening: null }`
 * · Cerrado: `{ open: false, label, closingTime: null, nextOpening: { day, shortDay, time } }`
 * · Sin datos parseables: `null`
 */
export const getOpeningStatus = (schedule, date = new Date()) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return null
  }

  const dayRanges = parseSchedule(schedule)

  if (!dayRanges) {
    return null
  }

  const currentDay = date.getDay()
  const currentMinutes = date.getHours() * 60 + date.getMinutes()
  const todayRanges = dayRanges[currentDay]
  const openRanges = todayRanges.filter(
    (range) => currentMinutes >= range.start && currentMinutes < range.end,
  )

  if (openRanges.length) {
    const closingMinutes = Math.min(...openRanges.map((range) => range.end))
    const closingTime = formatTime(closingMinutes)

    return {
      open: true,
      label: `Abierto · hasta ${closingTime}`,
      closingTime,
      nextOpening: null,
    }
  }

  for (let offset = 0; offset <= 7; offset += 1) {
    const dayIndex = (currentDay + offset) % 7
    const ranges = dayRanges[dayIndex]

    if (!ranges.length) {
      continue
    }

    const nextRange =
      offset === 0 ? ranges.find((range) => range.start > currentMinutes) : ranges[0]

    if (!nextRange) {
      continue
    }

    const time = formatTime(nextRange.start)
    const nextOpening = {
      day: DAY_NAMES[dayIndex],
      shortDay: SHORT_DAY_NAMES[dayIndex],
      time,
    }

    return {
      open: false,
      label: `Cerrado · abre ${nextOpening.shortDay} ${time}`,
      closingTime: null,
      nextOpening,
    }
  }

  return null
}
