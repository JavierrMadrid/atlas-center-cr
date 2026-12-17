import { Link } from 'react-router-dom'
import GlowMedia from '../ui/GlowMedia'
import TiltMedia from '../ui/TiltMedia'
import Icon from '../ui/Icon'
import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'

const FISIO_CARD = {
  title: 'Fisioterapia',
  description:
    'Valoración, tratamiento y readaptación para volver a entrenar con seguridad y con menos dolor.',
  href: '/fisioterapia',
  imageSrc: '/imagenes/fisio.webp',
  imageAlt: 'Sesión de fisioterapia deportiva en el gimnasio Atlas Center de Ciudad Real',
}

function TrainingSection({ programs }) {
  const items = Array.isArray(programs) ? programs : []
  const cards = items.length > 0 ? [...items, FISIO_CARD] : []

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
          <div className="modalities__grid">
            {cards.map((program, index) => (
              <Reveal
                key={`${program.title}-${program.href ?? index}`}
                as="article"
                delay={index * 70}
                className="modalities__card"
              >
                <Link
                  className="modalities__card-link-wrap"
                  to={program.href ?? '/tarifas-horarios'}
                >
                  {program.imageSrc && (
                    <GlowMedia className="modalities__glow" variant="fill">
                      <TiltMedia>
                        <img
                          src={program.imageSrc}
                          alt={program.imageAlt ?? `Imagen de ${program.title}`}
                          loading="lazy"
                          decoding="async"
                          width="1600"
                          height="1067"
                          style={
                            program.imagePosition
                              ? { objectPosition: program.imagePosition }
                              : undefined
                          }
                        />
                      </TiltMedia>
                    </GlowMedia>
                  )}
                  <div className="modalities__card-body">
                    <h3 className="modalities__card-title">{program.title}</h3>
                    <p className="modalities__card-text">{program.description}</p>
                    <span className="modalities__card-link">
                      Ver modalidad
                      <Icon name="arrowRight" size={15} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default TrainingSection
