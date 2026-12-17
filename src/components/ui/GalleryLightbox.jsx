import { useEffect, useRef } from 'react'
import Icon from './Icon'
import './GalleryLightbox.css'

function GalleryLightbox({ items, index, onClose, onPrev, onNext }) {
  const dialogRef = useRef(null)
  const list = Array.isArray(items) ? items : []
  const count = list.length
  const safeIndex = count > 0 ? ((index % count) + count) % count : 0
  const active = list[safeIndex]
  const showNav = count > 1

  // <dialog> + showModal(): top layer, fondo inerte, Esc y devolución del foco
  // los pone el navegador. Solo sincronizamos el estado de React con el cierre
  // nativo (Esc) para no quedarnos con un diálogo cerrado en el árbol.
  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) {
      return undefined
    }

    if (!dialog.open) {
      dialog.showModal()
    }

    const handleClose = () => onClose()
    // Esc: interceptamos cancel para que el lightbox siga en el DOM durante el
    // snapshot "viejo" de la View Transition al cerrar.
    const handleCancel = (event) => {
      event.preventDefault()
      onClose()
    }
    dialog.addEventListener('close', handleClose)
    dialog.addEventListener('cancel', handleCancel)

    return () => {
      dialog.removeEventListener('close', handleClose)
      dialog.removeEventListener('cancel', handleCancel)
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [onClose])

  if (!active) {
    return null
  }

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft' && showNav) {
      event.preventDefault()
      onPrev?.()
    } else if (event.key === 'ArrowRight' && showNav) {
      event.preventDefault()
      onNext?.()
    }
  }

  const label = active.caption || active.alt || 'Imagen ampliada'

  return (
    <dialog
      ref={dialogRef}
      className="gallery-lightbox"
      aria-label={label}
      onKeyDown={handleKeyDown}
      // El clic en la zona oscura (el propio <dialog>, no sus hijos) cierra.
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose()
      }}
    >
      <div className="gallery-lightbox__frame">
        <button
          type="button"
          className="gallery-lightbox__close"
          onClick={onClose}
          aria-label="Cerrar"
          autoFocus
        >
          <Icon name="close" size={20} />
        </button>

        {showNav && (
          <button
            type="button"
            className="gallery-lightbox__arrow gallery-lightbox__arrow--prev"
            aria-label="Imagen anterior"
            onClick={onPrev}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path
                d="M15 5l-7 7 7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}

        <figure className="gallery-lightbox__figure">
          <img
            className="gallery-lightbox__img"
            src={active.image}
            alt={active.alt || ''}
            width="1200"
            height="800"
            decoding="async"
            style={{ viewTransitionName: 'gallery-lightbox-media' }}
          />
          {active.caption ? (
            <figcaption className="gallery-lightbox__caption">{active.caption}</figcaption>
          ) : null}
        </figure>

        {showNav && (
          <button
            type="button"
            className="gallery-lightbox__arrow gallery-lightbox__arrow--next"
            aria-label="Imagen siguiente"
            onClick={onNext}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path
                d="M9 5l7 7-7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}

        <p className="sr-only" aria-live="polite">
          Imagen {safeIndex + 1} de {count}
          {active.caption || active.alt ? `: ${active.caption || active.alt}` : ''}
        </p>
      </div>
    </dialog>
  )
}

export default GalleryLightbox
