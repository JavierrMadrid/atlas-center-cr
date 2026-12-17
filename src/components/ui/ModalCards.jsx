import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { LayoutGroup, motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import GlowMedia from './GlowMedia'
import Icon from './Icon'
import TiltMedia from './TiltMedia'
import './ModalCards.css'

const SPEED_PRESETS = {
  slow: { stiffness: 180, damping: 30 },
  normal: { stiffness: 280, damping: 34 },
  fast: { stiffness: 420, damping: 38 },
  none: null,
}

function ModalCards({
  cards = [],
  animationVariant = 'scale',
  animationSpeed = 'normal',
  springStiffness,
  springDamping,
  radius = 20,
  inset,
  cardAspectRatio = '4 / 3',
  modalMaxWidth = 768,
  imageHeight = 384,
  gradientColor = '#7daa4f',
  backdropGradientPosition = '50% 10%',
  closeOnBackdropClick = true,
  closeOnEscape = true,
  showCloseButton = true,
  ariaLabel,
  onOpen,
  onClose,
  modalClassName = '',
  backdropClassName = '',
  className = '',
}) {
  const [activeId, setActiveId] = useState(null)
  const reduceMotion = useReducedMotion()
  const rootRef = useRef(null)
  const modalRef = useRef(null)
  const closeButtonRef = useRef(null)
  const returnFocusId = useRef(null)

  const list = useMemo(() => (Array.isArray(cards) ? cards : []), [cards])
  const activeCard = activeId ? list.find((card) => card.id === activeId) : null

  const preset = SPEED_PRESETS[animationSpeed] ?? SPEED_PRESETS.normal
  const spring =
    reduceMotion || !preset
      ? { duration: 0 }
      : {
          type: 'spring',
          stiffness: springStiffness ?? preset.stiffness,
          damping: springDamping ?? preset.damping,
        }
  const useMorph = animationVariant === 'scale' && !reduceMotion

  const openCard = useCallback(
    (card) => {
      if (!card) return
      returnFocusId.current = card.id
      setActiveId(card.id)
      onOpen?.(card)
    },
    [onOpen],
  )

  const closeCard = useCallback(() => {
    if (!activeId) return
    const card = list.find((item) => item.id === activeId) ?? null
    setActiveId(null)
    onClose?.(card)
  }, [activeId, list, onClose])

  useEffect(() => {
    if (!activeId) {
      if (!returnFocusId.current) return undefined
      const cardId = returnFocusId.current
      returnFocusId.current = null
      const frame = window.requestAnimationFrame(() => {
        const selector = `[data-modal-card-id="${cardId.replace(/"/g, '\\"')}"]`
        const target = rootRef.current?.querySelector(selector)
        target?.focus()
      })
      return () => window.cancelAnimationFrame(frame)
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusFrame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus()
    })

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && closeOnEscape) {
        event.preventDefault()
        closeCard()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      window.cancelAnimationFrame(focusFrame)
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [activeId, closeCard, closeOnEscape])

  const handleCardKeyDown = (event, card) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openCard(card)
    }
  }

  const handleModalKeyDown = (event) => {
    if (event.key !== 'Tab' || !modalRef.current) return
    const focusables = modalRef.current.querySelectorAll(
      'a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])',
    )
    if (focusables.length === 0) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const handleBackdropClick = (event) => {
    if (!closeOnBackdropClick) return
    if (event.target === event.currentTarget) closeCard()
  }

  const modalStyles = {
    '--modal-radius': `${radius}px`,
    '--modal-max-width': `${modalMaxWidth}px`,
    '--modal-image-height': `${imageHeight}px`,
    '--modal-gradient': activeCard?.gradientColor || gradientColor,
    '--modal-gradient-pos': backdropGradientPosition,
    ...(inset !== undefined ? { '--modal-inset': `${inset}px` } : {}),
  }

  const overlay = activeCard ? (
    <motion.div
      className={`modal-cards__backdrop ${backdropClassName}`.trim()}
      style={modalStyles}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.24 }}
      onClick={handleBackdropClick}
    >
      <motion.div
        ref={modalRef}
        layoutId={useMorph ? `modal-card-${activeCard.id}` : undefined}
        className={`modal-cards__modal ${modalClassName}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel || activeCard.title}
        transition={spring}
        onKeyDown={handleModalKeyDown}
      >
        <div className="modal-cards__media">
          {activeCard.videoSrc ? (
            <video
              className="modal-cards__video"
              src={activeCard.videoSrc}
              poster={activeCard.imageUrl}
              autoPlay
              muted
              loop
              playsInline
              controls
              preload="metadata"
            />
          ) : activeCard.imageUrl ? (
            <img
              className="modal-cards__image"
              src={activeCard.imageUrl}
              alt={activeCard.imageAlt ?? activeCard.title}
              style={
                activeCard.imagePosition ? { objectPosition: activeCard.imagePosition } : undefined
              }
            />
          ) : null}
          {showCloseButton ? (
            <button
              ref={closeButtonRef}
              type="button"
              className="modal-cards__close"
              onClick={closeCard}
              aria-label="Cerrar"
            >
              <Icon name="close" size={20} />
            </button>
          ) : null}
        </div>

        <div className="modal-cards__body">
          <div className="modal-cards__heading">
            <p className="modal-cards__eyebrow">Modalidad</p>
            <h2 className="modal-cards__title">{activeCard.title}</h2>
          </div>
          {activeCard.description ? (
            <p className="modal-cards__description">{activeCard.description}</p>
          ) : null}
          {activeCard.href ? (
            <Link className="btn btn--primary modal-cards__cta" to={activeCard.href} onClick={closeCard}>
              {activeCard.linkLabel || 'Ver modalidad'}
              <Icon name="arrowRight" size={16} className="btn__icon" />
            </Link>
          ) : null}
        </div>
      </motion.div>
    </motion.div>
  ) : null

  return (
    <div
      className="modal-cards-root"
      ref={rootRef}
      style={{ '--modal-card-aspect': cardAspectRatio }}
    >
      <LayoutGroup>
        <div className={`modal-cards__grid ${className}`.trim()}>
          {list.map((card) => {
            const isActive = card.id === activeId
            const layoutId = useMorph ? `modal-card-${card.id}` : undefined

            if (isActive) {
              return (
                <div
                  key={card.id}
                  className="modalities__card modalities__card--placeholder"
                  aria-hidden="true"
                />
              )
            }

            return (
              <motion.div
                key={card.id}
                layoutId={layoutId}
                transition={spring}
                className="modalities__card modal-cards__card"
                role="button"
                tabIndex={0}
                data-modal-card-id={card.id}
                aria-label={`Abrir ${card.title}`}
                onClick={() => openCard(card)}
                onKeyDown={(event) => handleCardKeyDown(event, card)}
              >
                {card.imageUrl ? (
                  <GlowMedia className="modalities__glow" variant="fill">
                    <TiltMedia>
                      <img
                        src={card.imageUrl}
                        alt={card.imageAlt ?? `Imagen de ${card.title}`}
                        loading="lazy"
                        decoding="async"
                        width="1600"
                        height="1067"
                        style={
                          card.imagePosition ? { objectPosition: card.imagePosition } : undefined
                        }
                      />
                    </TiltMedia>
                  </GlowMedia>
                ) : null}
                <span className="modal-card__expand" aria-hidden="true">
                  <Icon name="expand" size={14} />
                </span>
                <div className="modalities__card-body">
                  <span className="modalities__card-title">{card.title}</span>
                  <span className="modalities__card-text">{card.description}</span>
                  <span className="modalities__card-link">
                    {card.linkLabel || 'Ver modalidad'}
                    <Icon name="arrowRight" size={15} />
                  </span>
                </div>
              </motion.div>
            )
          })}
        </div>
      </LayoutGroup>

      {overlay && typeof document !== 'undefined' ? createPortal(overlay, document.body) : null}
    </div>
  )
}

export default ModalCards
