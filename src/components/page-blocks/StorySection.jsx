import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import GlowMedia from '../ui/GlowMedia'
import Icon from '../ui/Icon'
import './StorySection.css'

/* Copy e imágenes salen del contenido real del sitio (localAdminPanel.json,
   PilatesPage y FisioterapiaPage): no se inventa nada. */
const steps = [
  {
    id: 'entrenamiento',
    index: '01',
    title: 'Entrenamiento',
    claim: 'Grupos de máximo 5 personas',
    text: 'Clases reducidas con dos tipos de entrenamientos (funcional e híbrido)',
    linkLabel: 'Ver grupos reducidos',
    href: '/tarifas-horarios#tarifas-grupos-reducidos',
    image: '/imagenes/entrenamiento/funcional.webp',
    imageAlt: 'Entrenamiento guiado en zona funcional',
  },
  {
    id: 'pilates',
    index: '02',
    title: 'Pilates',
    claim: 'Clases de Pilates en Ciudad Real',
    text: 'Sesiones enfocadas en movilidad, control postural, respiración y trabajo de core dentro de los bonos de clase.',
    linkLabel: 'Ver pilates',
    href: '/pilates',
    image: '/imagenes/entrenamiento/yogaypilates.webp',
    imageFallback: '/imagenes/pilates.webp',
    imageAlt: 'Clase de pilates en el gimnasio Atlas Center de Ciudad Real',
  },
  {
    id: 'fisioterapia',
    index: '03',
    title: 'Fisioterapia',
    claim: 'Fisioterapia deportiva en Ciudad Real',
    text: 'Valoración, tratamiento y readaptación para volver a entrenar con seguridad y con menos dolor.',
    linkLabel: 'Ver fisioterapia',
    href: '/fisioterapia',
    image: '/imagenes/fisio.webp',
    imageFallback: '/imagenes/carrusel/fisio_carrusel.webp',
    imageAlt: 'Sesión de fisioterapia deportiva en el gimnasio Atlas Center de Ciudad Real',
  },
]

/* Fallback de imagen solo en cliente: evita un bucle si el fallback tampoco carga. */
function handleImageError(event) {
  const image = event.currentTarget
  const fallback = image.dataset.fallback

  if (!fallback || image.dataset.fallbackApplied === 'true') {
    return
  }

  image.dataset.fallbackApplied = 'true'
  image.src = fallback
}

function StorySection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const stepRefs = useRef([])

  useEffect(() => {
    const nodes = stepRefs.current.filter(Boolean)

    if (nodes.length === 0 || typeof IntersectionObserver === 'undefined') {
      return undefined
    }

    // Al cruzar cada paso la banda central del viewport, el paso más cercano
    // al centro pasa a ser el activo (imagen en crossfade + acento + progreso).
    const updateActive = () => {
      const center = window.innerHeight / 2
      let nearestIndex = null
      let nearestDistance = Infinity

      nodes.forEach((node, index) => {
        const rect = node.getBoundingClientRect()
        const distance = Math.abs(rect.top + rect.height / 2 - center)

        if (distance < nearestDistance) {
          nearestDistance = distance
          nearestIndex = index
        }
      })

      if (nearestIndex !== null) {
        setActiveIndex(nearestIndex)
      }
    }

    const observer = new IntersectionObserver(updateActive, {
      rootMargin: '-40% 0px -40% 0px',
      threshold: 0,
    })

    nodes.forEach((node) => observer.observe(node))

    return () => observer.disconnect()
  }, [])

  const progress = ((activeIndex + 1) / steps.length) * 100
  const counter = String(activeIndex + 1).padStart(2, '0')

  return (
    <section id="un-dia-en-atlas" className="section story-section" aria-labelledby="story-title">
      <div className="container story">
        <header className="section-head story__head">
          <p className="section-head__eyebrow">Un día en Atlas</p>
          <h2 className="section-head__title" id="story-title">
            Todo en un centro
          </h2>
          <p className="section-head__text">
            Entrenamiento, pilates y fisioterapia en Atlas Center.
          </p>
        </header>

        <div className="story__layout">
          <div className="story__media" aria-hidden="true">
            <GlowMedia
              className="story__glow"
              glowIntensity={0.45}
              fillOpacity={0.24}
              glowRadius={28}
              edgeSensitivity={32}
            >
              <div className="story__stack">
                {steps.map((step, index) => (
                  <img
                    key={step.id}
                    className={`story__img${index === activeIndex ? ' is-active' : ''}`}
                    src={step.image}
                    alt=""
                    width="1600"
                    height="1067"
                    loading="lazy"
                    decoding="async"
                    data-fallback={step.imageFallback}
                    onError={handleImageError}
                  />
                ))}
              </div>
            </GlowMedia>

            <div className="story__meter">
              <div className="story__bar">
                <span className="story__bar-fill" style={{ width: `${progress}%` }} />
              </div>
              <ol className="story__dots">
                {steps.map((step, index) => (
                  <li
                    key={step.id}
                    className={`story__dot${index === activeIndex ? ' is-active' : ''}`}
                  />
                ))}
              </ol>
              <p className="story__counter">
                <span>{counter}</span> / {String(steps.length).padStart(2, '0')}
              </p>
            </div>
          </div>

          <ol className="story__steps">
            {steps.map((step, index) => (
              <li key={step.id} className="story__step-item">
                <article
                  ref={(node) => {
                    stepRefs.current[index] = node
                  }}
                  className={`story__step${index === activeIndex ? ' is-active' : ''}`}
                  data-step-index={index}
                >
                  <figure className="story__step-media">
                    <img
                      src={step.image}
                      alt={step.imageAlt}
                      width="1600"
                      height="1067"
                      loading="lazy"
                      decoding="async"
                      data-fallback={step.imageFallback}
                      onError={handleImageError}
                    />
                  </figure>

                  <div className="story__step-body">
                    <p className="story__step-index">{step.index}</p>
                    <h3 className="story__step-title">{step.title}</h3>
                    <p className="story__step-claim">{step.claim}</p>
                    <p className="story__step-text">{step.text}</p>
                    <Link className="story__link" to={step.href}>
                      {step.linkLabel}
                      <Icon name="arrowRight" size={15} />
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

export default StorySection
