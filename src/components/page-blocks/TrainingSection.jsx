import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import GlowMedia from '../ui/GlowMedia'
import Icon from '../ui/Icon'
import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'

const PROGRAM_TAB_LABELS = {
  'Entrenamiento guiado': 'Funcional',
  'Sala open': 'Open',
  Pilates: 'Pilates',
}

const FISIO_TAB = {
  key: 'fisio',
  label: 'Fisio',
  title: 'Fisioterapia deportiva',
  description:
    'Valoración, tratamiento y readaptación para volver a entrenar con seguridad y con menos dolor.',
  href: '/fisioterapia',
  imageSrc: '/imagenes/fisio.webp',
  imageAlt: 'Sesión de fisioterapia deportiva en el gimnasio Atlas Center de Ciudad Real',
}

function TrainingSection({ programs }) {
  const items = Array.isArray(programs) ? programs : []
  const [activeIndex, setActiveIndex] = useState(0)
  const baseId = useId().replace(/:/g, '')
  const trackRef = useRef(null)
  const thumbRef = useRef(null)
  const tabRefs = useRef([])

  const tabs = [
    ...items.map((program, index) => ({
      ...program,
      key: `${program.title ?? 'programa'}-${program.href ?? index}`,
      label: PROGRAM_TAB_LABELS[program.title] ?? program.title ?? `Modalidad ${index + 1}`,
      title: program.title,
    })),
    FISIO_TAB,
  ]

  useEffect(() => {
    const track = trackRef.current
    if (!track) {
      return undefined
    }

    const updateThumb = () => {
      const thumb = thumbRef.current
      const activeTab = tabRefs.current[activeIndex]
      if (!thumb || !activeTab) {
        return
      }

      const trackRect = track.getBoundingClientRect()
      const tabRect = activeTab.getBoundingClientRect()
      const x = tabRect.left - trackRect.left - track.clientLeft + track.scrollLeft

      thumb.style.setProperty('--thumb-x', `${x}px`)
      thumb.style.setProperty('--thumb-width', `${tabRect.width}px`)
      if (thumb.dataset.ready !== 'true') {
        thumb.dataset.ready = 'true'
      }
    }

    updateThumb()

    if (typeof ResizeObserver === 'undefined') {
      return undefined
    }

    const observer = new ResizeObserver(updateThumb)
    observer.observe(track)
    tabRefs.current.forEach((tab) => {
      if (tab) {
        observer.observe(tab)
      }
    })

    return () => observer.disconnect()
  }, [activeIndex, tabs.length])

  const handleTabKeyDown = (event, index) => {
    const lastIndex = tabs.length - 1
    let nextIndex = null

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = index === lastIndex ? 0 : index + 1
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = index === 0 ? lastIndex : index - 1
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = lastIndex
    }

    if (nextIndex === null) {
      return
    }

    event.preventDefault()
    setActiveIndex(nextIndex)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <section id="entrenamientos" className="section">
      <div className="container">
        <Reveal>
          <SectionHeading
            eyebrow="Modalidades"
            title="Elige cómo entrenar"
            description="Entrenamiento guiado, sala open, pilates y fisioterapia. Un mismo criterio técnico y seguimiento adaptado a tu nivel."
          />
        </Reveal>

        {items.length === 0 ? (
          <p className="service__note">
            Estamos preparando las modalidades. Escríbenos desde{' '}
            <Link to="/contacto">contacto</Link> y te contamos cómo entrenar.
          </p>
        ) : (
          <Reveal delay={80}>
            <div className="training-selector">
              <div
                className="training-tabs"
                role="tablist"
                aria-label="Modalidades de entrenamiento"
                ref={trackRef}
              >
                <span className="training-tabs__thumb" aria-hidden="true" ref={thumbRef} />
                {tabs.map((tab, index) => {
                  const isActive = index === activeIndex
                  const tabId = `${baseId}-tab-${index}`
                  const panelId = `${baseId}-panel-${index}`

                  return (
                    <button
                      key={tab.key}
                      id={tabId}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls={panelId}
                      tabIndex={isActive ? 0 : -1}
                      className="training-tabs__tab"
                      ref={(node) => {
                        tabRefs.current[index] = node
                      }}
                      onClick={() => setActiveIndex(index)}
                      onKeyDown={(event) => handleTabKeyDown(event, index)}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>

              <div className="training-stage">
                {tabs.map((tab, index) => {
                  const isActive = index === activeIndex
                  const tabId = `${baseId}-tab-${index}`
                  const panelId = `${baseId}-panel-${index}`

                  return (
                    <article
                      key={tab.key}
                      id={panelId}
                      role="tabpanel"
                      aria-labelledby={tabId}
                      aria-hidden={!isActive}
                      inert={!isActive}
                      className={`training-stage__panel${isActive ? ' is-active' : ''}`}
                    >
                      <Link
                        className="training-stage__card"
                        to={tab.href ?? '/tarifas-horarios'}
                      >
                        <div className="training-stage__media">
                          {tab.imageSrc && (
                            <GlowMedia className="training-stage__glow" variant="fill">
                              <img
                                src={tab.imageSrc}
                                alt={tab.imageAlt ?? `Imagen de ${tab.title}`}
                                loading="lazy"
                                decoding="async"
                                width="1600"
                                height="1067"
                                style={
                                  tab.imagePosition
                                    ? { objectPosition: tab.imagePosition }
                                    : undefined
                                }
                              />
                            </GlowMedia>
                          )}
                        </div>
                        <div className="training-stage__body">
                          <h3 className="training-stage__title">{tab.title}</h3>
                          <p className="training-stage__text">{tab.description}</p>
                          <span className="training-stage__link">
                            Ver modalidad
                            <Icon name="arrowRight" size={15} />
                          </span>
                        </div>
                      </Link>
                    </article>
                  )
                })}
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}

export default TrainingSection
