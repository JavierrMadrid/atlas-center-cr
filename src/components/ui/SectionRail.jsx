import { useEffect, useState } from 'react'
import './SectionRail.css'

const ITEMS = [
  { id: null, label: 'Inicio', href: '#inicio' },
  { id: 'entrenamientos', label: 'Modalidades', href: '#entrenamientos' },
  { id: 'horarios', label: 'Horarios', href: '#horarios' },
  { id: 'galeria', label: 'Galería', href: '#galeria' },
  { id: 'fisioterapia', label: 'Fisioterapia', href: '#fisioterapia' },
  { id: 'equipo', label: 'Equipo', href: '#equipo' },
  { id: 'editorial', label: 'Editorial', href: '#editorial' },
]

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

function SectionRail() {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const sections = ITEMS.map((item) =>
      item.id ? document.getElementById(item.id) : null,
    )
    let frameId = 0

    const setActive = (nextIndex) => {
      setActiveIndex((currentIndex) =>
        currentIndex === nextIndex ? currentIndex : nextIndex,
      )
    }

    // Top/hero and bottom-of-page are edge cases where no tracked section
    // crosses the viewport center band; handle them explicitly.
    const updateEdges = () => {
      frameId = 0
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0
      const viewportHeight =
        window.innerHeight || document.documentElement.clientHeight || 0
      const scrollHeight =
        document.documentElement.scrollHeight || document.body.scrollHeight || 0

      if (scrollY <= viewportHeight * 0.35) {
        setActive(0)
        return
      }

      if (scrollY + viewportHeight >= scrollHeight - 2) {
        setActive(ITEMS.length - 1)
      }
    }

    const requestEdgeUpdate = () => {
      if (frameId) {
        return
      }

      frameId = window.requestAnimationFrame(updateEdges)
    }

    updateEdges()

    let observer

    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) {
              continue
            }

            const index = ITEMS.findIndex(
              (item) => item.id && item.id === entry.target.id,
            )

            if (index >= 0) {
              setActive(index)
            }
          }
        },
        { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
      )

      for (const section of sections) {
        if (section) {
          observer.observe(section)
        }
      }
    }

    window.addEventListener('scroll', requestEdgeUpdate, { passive: true })
    window.addEventListener('resize', requestEdgeUpdate, { passive: true })

    return () => {
      if (observer) {
        observer.disconnect()
      }

      window.removeEventListener('scroll', requestEdgeUpdate)
      window.removeEventListener('resize', requestEdgeUpdate)

      if (frameId) {
        window.cancelAnimationFrame(frameId)
      }
    }
  }, [])

  const handleClick = (event, item) => {
    event.preventDefault()

    const behavior = prefersReducedMotion() ? 'auto' : 'smooth'

    if (!item.id) {
      window.scrollTo({ top: 0, behavior })
      setActiveIndex(0)
      return
    }

    const target = document.getElementById(item.id)

    if (!target) {
      return
    }

    const headerValue = window
      .getComputedStyle(document.documentElement)
      .getPropertyValue('--header-h')
    const parsedHeader = Number.parseFloat(headerValue)
    const headerHeight = Number.isFinite(parsedHeader) ? parsedHeader : 72

    // Sum offsetTop instead of getBoundingClientRect: a section wrapped in
    // `.reveal` may still carry its initial translateY(22px), which would make
    // the scroll land 22px too far and hide the top under the header.
    let documentTop = 0
    let node = target
    while (node) {
      documentTop += node.offsetTop
      node = node.offsetParent
    }

    const top = Math.max(0, documentTop - headerHeight)

    window.scrollTo({ top, behavior })

    const nextIndex = ITEMS.findIndex((entry) => entry.id === item.id)
    if (nextIndex >= 0) {
      setActiveIndex(nextIndex)
    }
  }

  return (
    <nav className="section-rail" aria-label="Secciones de la página">
      <ul className="section-rail__list">
        {ITEMS.map((item, index) => {
          const isActive = index === activeIndex

          return (
            <li key={item.label} className="section-rail__item">
              <a
                href={item.href}
                className={`section-rail__link${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={(event) => handleClick(event, item)}
              >
                <span className="section-rail__dot" aria-hidden="true" />
                <span className="section-rail__label">{item.label}</span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default SectionRail
