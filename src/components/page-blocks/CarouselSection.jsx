import { useCallback, useState } from 'react'
import GalleryLightbox from '../ui/GalleryLightbox'
import Reveal from '../ui/Reveal'

function CarouselSection({ images }) {
  const gallery = Array.isArray(images) ? images : []
  const items = gallery.map(({ src, alt, caption }) => ({ image: src, alt, caption }))

  const [lightboxIndex, setLightboxIndex] = useState(null)
  const lightboxOpen = lightboxIndex !== null

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null)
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
              <div className="gallery__grid">
                {items.map((item, index) => (
                  <button
                    key={item.image}
                    type="button"
                    className="gallery__item"
                    onClick={() => setLightboxIndex(index)}
                    aria-label={`Ampliar imagen: ${
                      item.alt || item.caption || `imagen ${index + 1}`
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.alt || ''}
                      loading="lazy"
                      decoding="async"
                      width="1200"
                      height="800"
                    />
                    {item.caption ? <span className="gallery__caption">{item.caption}</span> : null}
                  </button>
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </section>
    </>
  )
}

export default CarouselSection
