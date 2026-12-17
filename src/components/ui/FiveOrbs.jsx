import { useState } from 'react'
import './FiveOrbs.css'

const ORBS = [
  {
    label: 'Grupos de 5',
    detail: 'Máximo cinco personas por clase guiada.',
  },
  {
    label: 'Técnica',
    detail: 'Seguimiento técnico continuo en cada movimiento.',
  },
  {
    label: 'Seguimiento real',
    detail: 'Técnicos y fisioterapeutas diseñan tu progresión.',
  },
  {
    label: 'Funcional + híbrido',
    detail: 'Entrenamiento guiado y sala open en un mismo espacio.',
  },
  {
    label: 'Todo en un centro',
    detail: 'Pilates, sala open y fisioterapia en un mismo espacio.',
  },
]

function FiveOrbs({ className = '' }) {
  const [active, setActive] = useState(0)

  return (
    <div className={`five-orbs ${className}`.trim()}>
      <p className="five-orbs__motif" aria-hidden="true">
        <span className="five-orbs__motif-title">5 plazas</span>
        <span className="five-orbs__motif-dots">
          {ORBS.map((orb, index) => (
            <span
              key={orb.label}
              className={`five-orbs__motif-dot${index === active ? ' is-active' : ''}`}
            />
          ))}
        </span>
      </p>

      <div
        className="five-orbs__row"
        role="group"
        aria-label="Señas de identidad de Atlas Center: 5 plazas"
      >
        <span className="five-orbs__rail" aria-hidden="true" />
        {ORBS.map((orb, index) => {
          const isActive = index === active
          return (
            <button
              key={orb.label}
              type="button"
              className={`five-orbs__orb${isActive ? ' five-orbs__orb--active' : ''}`}
              aria-label={`${orb.label}: ${orb.detail}`}
              aria-pressed={isActive}
              title={orb.label}
              onClick={() => setActive(index)}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
            >
              <span className="five-orbs__orb-core" aria-hidden="true" />
            </button>
          )
        })}
      </div>

      <div className="five-orbs__caption" aria-live="polite">
        {ORBS.map((orb, index) => {
          const isActive = index === active
          return (
            <span
              key={orb.label}
              className={`five-orbs__caption-item${isActive ? ' five-orbs__caption-item--active' : ''}`}
              aria-hidden={isActive ? undefined : 'true'}
            >
              <span className="five-orbs__caption-label">{orb.label}</span>
              <span className="five-orbs__caption-detail">{orb.detail}</span>
            </span>
          )
        })}
      </div>
    </div>
  )
}

export default FiveOrbs
