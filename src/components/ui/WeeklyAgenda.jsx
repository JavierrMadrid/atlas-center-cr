import { useEffect, useId, useMemo, useState } from 'react'
import Icon from './Icon'
import Reveal from './Reveal.jsx'
import './WeeklyAgenda.css'

const WEEKDAYS = [
  { weekday: 0, initial: 'L', name: 'Lunes' },
  { weekday: 1, initial: 'M', name: 'Martes' },
  { weekday: 2, initial: 'X', name: 'Miércoles' },
  { weekday: 3, initial: 'J', name: 'Jueves' },
  { weekday: 4, initial: 'V', name: 'Viernes' },
  { weekday: 5, initial: 'S', name: 'Sábado' },
  { weekday: 6, initial: 'D', name: 'Domingo' },
]

const DAY_ALIASES = {
  lunes: 0,
  lun: 0,
  martes: 1,
  mar: 1,
  miercoles: 2,
  mie: 2,
  jueves: 3,
  jue: 3,
  viernes: 4,
  vie: 4,
  sabado: 5,
  sab: 5,
  domingo: 6,
  dom: 6,
}

const DAY_TOKEN_PATTERN =
  /\b(lunes|lun|martes|mar|miercoles|mie|jueves|jue|viernes|vie|sabado|sab|domingo|dom)\b/g

const normalizeDayText = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

// "Lunes a Viernes" expands to Monday-Friday; lists/ranges can be combined
// ("Lunes a Miércoles y Viernes") without inventing days that are not listed.
const parseWeekdayIndices = (dayText) => {
  const normalized = normalizeDayText(dayText)

  if (!normalized) {
    return []
  }

  const matches = []
  DAY_TOKEN_PATTERN.lastIndex = 0
  let match = DAY_TOKEN_PATTERN.exec(normalized)

  while (match) {
    matches.push({
      weekday: DAY_ALIASES[match[1]],
      start: match.index,
      end: DAY_TOKEN_PATTERN.lastIndex,
    })
    match = DAY_TOKEN_PATTERN.exec(normalized)
  }

  const indices = []

  for (let position = 0; position < matches.length; position += 1) {
    const current = matches[position]
    const next = matches[position + 1]

    if (next) {
      const between = normalized.slice(current.end, next.start)

      if (/^\s*(?:al|a|[-–—])\s*$/.test(between)) {
        if (current.weekday <= next.weekday) {
          for (let weekday = current.weekday; weekday <= next.weekday; weekday += 1) {
            indices.push(weekday)
          }
        } else {
          indices.push(current.weekday, next.weekday)
        }

        position += 1
        continue
      }
    }

    indices.push(current.weekday)
  }

  return Array.from(new Set(indices))
}

const parseHourChips = (hours) => {
  if (typeof hours !== 'string') {
    return []
  }

  return hours
    .split(/\s+y\s+|,/i)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) =>
      chunk.replace(/(\d{1,2}:\d{2})\s*[-–—]\s*(\d{1,2}:\d{2})/g, '$1 – $2'),
    )
}

const buildWeekDays = (schedule) => {
  const entries = Array.isArray(schedule) ? schedule : []
  const byWeekday = new Map()

  for (const entry of entries) {
    if (!entry || typeof entry !== 'object') {
      continue
    }

    const weekdayIndices = parseWeekdayIndices(entry.day)

    if (weekdayIndices.length === 0) {
      continue
    }

    const chips = parseHourChips(entry.hours)

    for (const weekday of weekdayIndices) {
      const existing = byWeekday.get(weekday)

      if (existing) {
        for (const chip of chips) {
          if (!existing.chips.includes(chip)) {
            existing.chips.push(chip)
          }
        }
      } else {
        const definition = WEEKDAYS[weekday]
        byWeekday.set(weekday, {
          weekday,
          initial: definition.initial,
          name: definition.name,
          chips: [...chips],
        })
      }
    }
  }

  return WEEKDAYS.filter((day) => byWeekday.has(day.weekday)).map((day) =>
    byWeekday.get(day.weekday),
  )
}

function WeeklyAgenda({ schedule = [], variant = 'full' }) {
  const isCompact = variant === 'compact'
  const days = useMemo(() => buildWeekDays(schedule), [schedule])
  const daysSignature = days.map((day) => day.weekday).join(',')
  const [activeIndex, setActiveIndex] = useState(0)
  const baseId = useId().replace(/:/g, '')
  const headingId = `week-agenda-title-${baseId}`
  const panelId = `week-agenda-panel-${baseId}`

  // "Today" is resolved after mount so SSR/prerender keeps the initial day 0
  // and does not cause a hydration mismatch.
  useEffect(() => {
    if (!daysSignature) {
      return undefined
    }

    const todayWeekday = (new Date().getDay() + 6) % 7
    const available = daysSignature.split(',').map(Number)
    const todayPosition = available.indexOf(todayWeekday)
    const nextIndex = todayPosition >= 0 ? todayPosition : 0
    const frame = requestAnimationFrame(() => {
      setActiveIndex((currentIndex) => (currentIndex === nextIndex ? currentIndex : nextIndex))
    })

    return () => cancelAnimationFrame(frame)
  }, [daysSignature])

  const resolvedIndex = activeIndex < days.length ? activeIndex : 0
  const activeDay = days[resolvedIndex]

  if (!activeDay) {
    return null
  }

  const HeadingTag = isCompact ? 'h2' : 'h3'

  const card = (
    <div className={`week-agenda week-agenda--${isCompact ? 'compact' : 'full'}`}>
      <div className="week-agenda__header">
        <span className="week-agenda__icon" aria-hidden="true">
          <Icon name="clock" size={18} />
        </span>
        <HeadingTag id={headingId} className="week-agenda__title">
          Horarios de apertura
        </HeadingTag>
      </div>

      <div className="week-agenda__days" role="group" aria-label="Días de apertura">
        {days.map((day, index) => {
          const isActive = index === resolvedIndex

          return (
            <button
              key={day.weekday}
              type="button"
              className={`week-agenda__day${isActive ? ' is-active' : ''}`}
              aria-expanded={isActive}
              aria-controls={panelId}
              onClick={() => setActiveIndex(index)}
            >
              <span className="week-agenda__day-letter" aria-hidden="true">
                {day.initial}
              </span>
              <span className="sr-only">{day.name}</span>
            </button>
          )
        })}
      </div>

      <div
        id={panelId}
        className="week-agenda__panel"
        role="region"
        aria-label={`Horario de ${activeDay.name}`}
      >
        <span className="week-agenda__panel-day">{activeDay.name}</span>
        <div className="week-agenda__chips">
          {activeDay.chips.map((chip) => (
            <span className="week-agenda__chip" key={chip}>
              {chip}
            </span>
          ))}
        </div>
      </div>
    </div>
  )

  if (isCompact) {
    return (
      <Reveal as="section" id="horarios" className="section week-agenda-section" aria-labelledby={headingId}>
        <div className="container">{card}</div>
      </Reveal>
    )
  }

  return card
}

export default WeeklyAgenda
