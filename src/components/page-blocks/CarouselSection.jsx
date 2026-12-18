import { useCallback, useState } from 'react'
import { flushSync } from 'react-dom'
import DepthCarousel from '../ui/DepthCarousel'
import GalleryLightbox from '../ui/GalleryLightbox'
import Reveal from '../ui/Reveal'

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

function CarouselSection({ images }) {
  const gallery = Array.isArray(images) ? images : []
  const items = gallery.map(({ src, alt, caption }) => ({ image: src, alt, caption }))

  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [vtSourceIndex, setVtSourceIndex] = useState(null)
  const lightboxOpen = lightboxIndex !== null

  const openLightbox = useCallback(
    (index) => {
      if (index < 0 || index >= items.length) return

      if (!supportsViewTransition()) {
        setLightboxIndex(index)
        return
      }

      // La imagen de la card pulsada lleva el nombre compartido en el snapshot
      // "viejo"; ya dentro de la transición se limpia y se pasa al lightbox.
      try {
        flushSync(() => setVtSourceIndex(index))
        document.startViewTransition(() => {
          flushSync(() => {
            setVtSourceIndex(null)
            setLightboxIndex(index)
          })
        })
      } catch {
        setVtSourceIndex(null)
        setLightboxIndex(index)
      }
    },
    [items.length],
  )

  const closeLightbox = useCallback(() => {
    if (!supportsViewTransition()) {
      setLightboxIndex(null)
      return
    }

    try {
      document.startViewTransition(() => {
        flushSync(() => setLightboxIndex(null))
      })
    } catch {
      setLightboxIndex(null)
    }
  }, [])

  const showPrevious = useCallback(() => {
    setLightboxIndex((current) => {
      if (current === null || items.length === 0) return current
      return (current - 1 + items.length) % items.length
    })
  }, [items.length])

  const showNext = useCallback(() => {
    setLightboxIndex((current) => {
      if (current === null || items.length === 0) return current
      return (current + 1) % items.length
    })
  }, [items.length])

  return (
    <>
      {lightboxOpen && (
        <GalleryLightbox
          items={items}
          index={lightboxIndex}
          onClose={closeLightbox}
          onPrev={showPrevious}
          onNext={showNext}
        />
      )}

      <section id="galeria" className="section section--flush" aria-labelledby="galeria-title">
        <div className="container">
          <h2 id="galeria-title" className="sr-only">
            Galería del centro
          </h2>
          {gallery.length === 0 ? (
          <p className="service__note">Próximamente, imágenes del centro.</p>
        ) : (
          <Reveal delay={80}>
            <div className="gallery__stage">
              <DepthCarousel
                items={items}
                cardWidth={720}
                cardHeight={480}
                depth={280}
                spread={170}
                tilt={22}
                tiltDirection="right"
                perspective={1400}
                visibleCards={4}
                falloff={0.2}
                blur={6}
                autoplay={!lightboxOpen}
                autoplayDelay={5000}
                loop
                showControls
                showIndicators
                onOpen={openLightbox}
                viewTransitionName="gallery-lightbox-media"
                transitionIndex={vtSourceIndex}
                hideTransitionName={lightboxOpen}
              />
            </div>
          </Reveal>
        )}
      </div>
    </section>
    </>
  )
}

export default CarouselSection
