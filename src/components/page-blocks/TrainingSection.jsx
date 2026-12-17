import { Link } from 'react-router-dom'
import ModalCards from '../ui/ModalCards'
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
  const cards =
    items.length > 0
      ? [...items, FISIO_CARD].map((program, index) => ({
          id: `${program.title}-${program.href ?? index}`,
          title: program.title,
          description: program.description,
          imageUrl: program.imageSrc,
          imageAlt: program.imageAlt ?? `Imagen de ${program.title}`,
          imagePosition: program.imagePosition,
          href: program.href ?? '/tarifas-horarios',
          linkLabel: 'Ver modalidad',
          videoSrc: program.videoSrc,
          gradientColor: program.gradientColor,
        }))
      : []

  return (
    <section id="entrenamientos" className="section">
      <div className="container">
        <Reveal>
          <SectionHeading eyebrow="Modalidades" title="Elige cómo entrenar" />
        </Reveal>

        {items.length === 0 ? (
          <p className="service__note">
            Estamos preparando las modalidades. Escríbenos desde{' '}
            <Link to="/contacto">contacto</Link> y te contamos cómo entrenar.
          </p>
        ) : (
          <Reveal delay={80}>
            <ModalCards
              cards={cards}
              className="modalities__grid"
              modalMaxWidth={768}
              imageHeight={384}
              radius={20}
              gradientColor="#7daa4f"
            />
          </Reveal>
        )}
      </div>
    </section>
  )
}

export default TrainingSection
