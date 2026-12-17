import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import Icon from '../ui/Icon'
import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'


const EMOJI_PATTERNS = [
  /[\u{1F000}-\u{1FAFF}]/gu,
  /[\u{2600}-\u{27BF}]/gu,
  /[\u{2B00}-\u{2BFF}]/gu,
  /[\u{FE0F}]/gu,
  /[\u{200D}]/gu,
]

const stripEmoji = (value) => {
  if (typeof value !== 'string') {
    return value
  }

  let result = value
  for (const pattern of EMOJI_PATTERNS) {
    result = result.replace(pattern, '')
  }

  return result
}

const renderInlineMarkdown = (text) => {
  const value = typeof text === 'string' ? text : ''
  const segments = value.split(/(\*\*[^*]+\*\*)/g)

  return segments.map((segment, index) => {
    const boldMatch = segment.match(/^\*\*([^*]+)\*\*$/)

    if (boldMatch) {
      return <strong key={`strong-${index}`}>{boldMatch[1]}</strong>
    }

    return <span key={`text-${index}`}>{segment}</span>
  })
}

const renderTrainerDescription = (description) => {
  const content =
    typeof description === 'string'
      ? stripEmoji(description)
          .replace(/\\r\\n/g, '\n')
          .replace(/\r\n/g, '\n')
          .replace(/\\n/g, '\n')
          .trim()
      : ''

  if (!content) {
    return null
  }

  const blocks = []
  let currentBlock = null
  let pendingEmptyLines = 0

  for (const rawLine of content.split('\n')) {
    const line = rawLine.trim()

    if (!line) {
      if (currentBlock?.lines.length) {
        blocks.push(currentBlock)
      }

      currentBlock = null
      pendingEmptyLines += 1
      continue
    }

    if (pendingEmptyLines > 0 && blocks.length > 0) {
      for (let index = 0; index < pendingEmptyLines; index += 1) {
        blocks.push({ type: 'spacer' })
      }
    }

    pendingEmptyLines = 0

    const nextType = line.startsWith('- ') ? 'list' : 'paragraph'
    const nextLine = nextType === 'list' ? line.slice(2) : line

    if (!currentBlock || currentBlock.type !== nextType) {
      if (currentBlock?.lines.length) {
        blocks.push(currentBlock)
      }

      currentBlock = { type: nextType, lines: [] }
    }

    currentBlock.lines.push(nextLine)
  }

  if (currentBlock?.lines.length) {
    blocks.push(currentBlock)
  }

  return blocks.map((block, blockIndex) => {
    if (block.type === 'spacer') {
      return <div key={`spacer-${blockIndex}`} className="trainer-card__description-spacer" />
    }

    if (block.type === 'list') {
      return (
        <ul key={`list-${blockIndex}`}>
          {block.lines.map((line, lineIndex) => (
            <li key={`list-item-${blockIndex}-${lineIndex}`}>{renderInlineMarkdown(line)}</li>
          ))}
        </ul>
      )
    }

    return (
      <p key={`p-${blockIndex}`}>
        {block.lines.map((line, lineIndex) => (
          <span key={`p-line-${blockIndex}-${lineIndex}`}>
            {lineIndex > 0 ? <br /> : null}
            {renderInlineMarkdown(line)}
          </span>
        ))}
      </p>
    )
  })
}

const trainerImagePositions = {
  Sergio: { objectPosition: '25% center' },
  Carlos: { objectPosition: 'center 18%' },
}

function TrainersSection({
  trainers,
  headingLevel = 'h2',
  headingTitle = 'Equipo',
  headingDescription,
  viewAll = false,
}) {
  const [active, setActive] = useState(null)
  const modalRef = useRef(null)
  const triggerRef = useRef(null)

  const CardHeading = headingLevel === 'h1' ? 'h2' : 'h3'
  const trainerList = Array.isArray(trainers) ? trainers : []

  const openTrainer = (trainer, event) => {
    triggerRef.current = event.currentTarget
    setActive(trainer)
  }

  const close = useCallback(() => {
    setActive(null)
  }, [])

  useEffect(() => {
    const dialog = modalRef.current

    if (!active || !dialog) {
      return undefined
    }

    if (!dialog.open) {
      dialog.showModal()
    }

    const onCancel = (event) => {
      event.preventDefault()
      setActive(null)
    }

    const onClose = () => setActive(null)

    dialog.addEventListener('cancel', onCancel)
    dialog.addEventListener('close', onClose)

    return () => {
      dialog.removeEventListener('cancel', onCancel)
      dialog.removeEventListener('close', onClose)

      if (dialog.open) {
        dialog.close()
      }

      triggerRef.current?.focus()
    }
  }, [active])

  return (
    <section id="equipo" className="section">
      <div className="container">
        <Reveal>
          <div className="trainers-section__intro">
            <SectionHeading
              level={headingLevel}
              title={headingTitle}
              description={headingDescription}
            />
            {viewAll ? (
              <Link className="btn btn--ghost" to="/equipo">
                Conoce al equipo
                <Icon name="arrowRight" size={16} className="btn__icon" />
              </Link>
            ) : null}
          </div>
        </Reveal>

        {trainerList.length === 0 ? (
          <p className="service__note">
            Estamos completando el equipo. Escríbenos desde{' '}
            <Link to="/contacto">contacto</Link> y te contamos quién te acompaña.
          </p>
        ) : (
          <div className="trainers-grid">
            {trainerList.map((trainer, index) => (
              <Reveal key={trainer.name} as="article" delay={index * 60} className="trainer-card">
                <button
                  type="button"
                  className="trainer-card__open"
                  onClick={(event) => openTrainer(trainer, event)}
                  aria-label={`Ver perfil de ${trainer.name}`}
                >
                  <img
                    src={trainer.image}
                    alt={`Miembro del equipo ${trainer.name}`}
                    loading="lazy"
                    decoding="async"
                    width="1200"
                    height="1600"
                    style={trainerImagePositions[trainer.name]}
                  />
                  <span className="trainer-card__caption">
                    <CardHeading className="trainer-card__name">{trainer.name}</CardHeading>
                    <span className="trainer-card__role">{trainer.profession}</span>
                    <span className="trainer-card__hint">Ver perfil</span>
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {active && typeof document !== 'undefined'
        ? createPortal(
            <dialog
              ref={modalRef}
              className="trainer-modal"
              aria-label={`Perfil de ${active.name}`}
              onClick={(event) => {
                if (event.target === modalRef.current) close()
              }}
            >
              <div className="trainer-modal__card">
                <button
                  type="button"
                  className="trainer-modal__close"
                  aria-label="Cerrar perfil"
                  autoFocus
                  onClick={close}
                >
                  <Icon name="close" size={20} />
                </button>

                <figure className="trainer-modal__media">
                  <img
                    src={active.image}
                    alt={`Miembro del equipo ${active.name}`}
                    decoding="async"
                    width="1200"
                    height="1600"
                    style={trainerImagePositions[active.name]}
                  />
                </figure>

                <div className="trainer-modal__body">
                  <CardHeading className="trainer-card__heading">{active.name}</CardHeading>
                  <p className="trainer-card__role">{active.profession}</p>
                  <div className="trainer-card__description">
                    {renderTrainerDescription(active.description)}
                  </div>
                </div>
              </div>
            </dialog>,
            document.body,
          )
        : null}
    </section>
  )
}

export default TrainersSection
