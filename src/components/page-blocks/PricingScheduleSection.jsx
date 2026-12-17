import { Link } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Icon from '../ui/Icon'
import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'
import WeeklyAgenda from '../ui/WeeklyAgenda'

const prefersReducedMotion = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const supportsViewTransition = () =>
  typeof document !== 'undefined' &&
  typeof document.startViewTransition === 'function' &&
  !prefersReducedMotion()

const runViewTransition = (update) => {
  if (!supportsViewTransition()) {
    update()
    return
  }

  document.startViewTransition(() => {
    flushSync(update)
  })
}

function PricingScheduleSection({
  pricingPlans,
  pricingPolicy,
  schedule,
  headingLevel = 'h2',
  headingTitle = 'Tarifas y horarios',
  headingDescription,
}) {
  const [lightbox, setLightbox] = useState(null)
  const [activePlanKey, setActivePlanKey] = useState(null)
  const lightboxRef = useRef(null)

  const closeLightbox = () => {
    runViewTransition(() => setLightbox(null))
  }

  const openLightbox = (nextLightbox, planKey) => {
    if (!supportsViewTransition()) {
      setLightbox(nextLightbox)
      return
    }

    // Let the clicked card carry the shared name in the old snapshot, then move
    // that name to the lightbox image so it morphs card -> dialog.
    if (activePlanKey !== planKey) {
      flushSync(() => setActivePlanKey(planKey))
    }

    runViewTransition(() => setLightbox(nextLightbox))
  }

  // Los títulos de grupo deben quedar justo debajo del encabezado de la sección.
  const GroupTitle = headingLevel === 'h1' ? 'h2' : 'h3'

  // <dialog> + showModal(): top layer, fondo inerte, Esc y devolución del foco
  // los pone el navegador. Solo sincronizamos el estado de React con el cierre
  // nativo (Esc) para no quedarnos con un diálogo cerrado en el árbol.
  useEffect(() => {
    const dialog = lightboxRef.current

    if (!dialog || !lightbox) {
      return undefined
    }

    if (!dialog.open) {
      dialog.showModal()
    }

    const handleClose = () => closeLightbox()
    dialog.addEventListener('close', handleClose)

    return () => {
      dialog.removeEventListener('close', handleClose)
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [lightbox])

  const normalizePlanName = (name) =>
    name
      .replace(/^\s*grupos reducidos\s*-\s*/i, '')
      .replace(/^\s*(entrenamiento\s*)?guiad[oa]s?\s*-\s*/i, '')
      .replace(/^\s*solo open\s*-\s*/i, '')
      .replace(/^\s*open\s*-\s*/i, '')
      .trim()

  const allPlans = Array.isArray(pricingPlans) ? pricingPlans : []
  const guidedPlans = allPlans.filter((plan) => /grupos reducidos|guiad[oa]s?/i.test(plan.name))
  const openPlans = allPlans.filter((plan) => /solo open|\bopen\b/i.test(plan.name))
  const otherPlans = allPlans.filter(
    (plan) => !guidedPlans.includes(plan) && !openPlans.includes(plan),
  )

  const planGroups = [
    {
      key: 'guided',
      id: 'tarifas-grupos-reducidos',
      title: 'Entrenamiento guiado',
      plans: guidedPlans,
    },
    {
      key: 'open',
      id: 'tarifas-solo-open',
      title: 'Sala open',
      plans: [...openPlans, ...otherPlans],
    },
  ].filter((group) => group.plans.length > 0)

  const scheduleRows = Array.isArray(schedule) ? schedule : []

  return (
    <>
      {lightbox && (
        <dialog
          ref={lightboxRef}
          className="lightbox"
          aria-label={lightbox.alt}
          // El clic en la zona oscura (el propio <dialog>, no sus hijos) cierra.
          onClick={(event) => {
            if (event.target === lightboxRef.current) closeLightbox()
          }}
        >
          <button
            type="button"
            className="lightbox__close"
            onClick={closeLightbox}
            aria-label="Cerrar"
            autoFocus
          >
            <Icon name="close" size={20} />
          </button>
          <img
            src={lightbox.src}
            alt={lightbox.alt}
            width="1200"
            height="1800"
            decoding="async"
            style={{ viewTransitionName: 'price-lightbox-media' }}
          />
        </dialog>
      )}

      <section id="tarifas-horarios" className="section">
        <div className="container">
          <div className="pricing__layout">
            <div>
              <Reveal>
                <SectionHeading
                  level={headingLevel}
                  title={headingTitle}
                  description={headingDescription}
                />
              </Reveal>

              {planGroups.length === 0 ? (
                <p className="service__note">
                  No hay tarifas publicadas todavía. Escríbenos desde{' '}
                  <Link to="/contacto">contacto</Link> y te informamos.
                </p>
              ) : null}

              {planGroups.map((group, groupIndex) => (
                <Reveal key={group.key} className="pricing__group" delay={groupIndex * 90}>
                  <GroupTitle className="pricing__group-title" id={group.id}>
                    {group.title}
                  </GroupTitle>
                  <div className="pricing__grid">
                    {group.plans.map((plan, planIndex) => {
                      const planLabel = normalizePlanName(plan.name)
                      const planKey = `${group.key}-${plan.name}`

                      if (plan.imageSrc) {
                        return (
                          <Reveal
                            as="button"
                            key={plan.name}
                            type="button"
                            className="price-card price-card--image"
                            delay={planIndex * 80}
                            onClick={() =>
                              openLightbox(
                                { src: plan.imageSrc, alt: `Tarifa ${planLabel}` },
                                planKey,
                              )
                            }
                            aria-label={`Ver tarifa ${planLabel} en grande`}
                          >
                            <img
                              src={plan.imageSrc}
                              alt={`Tarifa ${planLabel}`}
                              loading="lazy"
                              decoding="async"
                              style={
                                activePlanKey === planKey && !lightbox
                                  ? { viewTransitionName: 'price-lightbox-media' }
                                  : undefined
                              }
                            />
                            <span className="price-card__zoom">
                              Ver tarifa
                              <Icon name="expand" size={16} />
                            </span>
                          </Reveal>
                        )
                      }

                      return (
                        <Reveal
                          as="article"
                          key={plan.name}
                          className="price-card"
                          delay={planIndex * 80}
                        >
                          <span className="price-card__name">{planLabel}</span>
                          <span className="price-card__price">{plan.price || 'Consultar'}</span>
                          <p className="price-card__details">
                            {plan.details || 'Consulta las condiciones en el gimnasio.'}
                          </p>
                        </Reveal>
                      )
                    })}
                  </div>
                </Reveal>
              ))}
            </div>

            <div>
              {scheduleRows.length === 0 ? (
                <Reveal as="p" className="service__note" delay={80}>
                  Horarios no disponibles. Consúltanos.
                </Reveal>
              ) : (
                <Reveal delay={80}>
                  <WeeklyAgenda schedule={schedule} variant="full" />
                </Reveal>
              )}
              {pricingPolicy ? (
                <Reveal as="p" className="service__note" delay={160}>
                  {pricingPolicy}
                </Reveal>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default PricingScheduleSection