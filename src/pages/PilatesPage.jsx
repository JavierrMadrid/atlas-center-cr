import PageShell from '../components/layout/PageShell'
import { Link } from 'react-router-dom'
import GlowMedia from '../components/ui/GlowMedia'
import TiltMedia from '../components/ui/TiltMedia'
import Reveal from '../components/ui/Reveal'
import SectionHeading from '../components/ui/SectionHeading'

const focuses = [
  {
    title: 'Control postural',
    text: 'Conciencia corporal y alineación para corregir malos hábitos y proteger la espalda.',
  },
  {
    title: 'Fuerza del core',
    text: 'Activación del suelo pélvico y del transverso abdominal en cada ejercicio.',
  },
  {
    title: 'Movilidad y flexibilidad',
    text: 'Trabajo funcional que mejora el rango de movimiento y la estabilidad lumbar.',
  },
  {
    title: 'Respiración',
    text: 'Coordinación de la respiración con el movimiento para controlar cada repetición.',
  },
]

function PilatesPage() {
  return (
    <PageShell>
      <section className="section">
        <div className="container">
          <Reveal>
            <SectionHeading
              level="h1"
              title="Clases de Pilates en Ciudad Real"
              description="En Atlas Center damos clases de pilates para todos los niveles. Mejora tu postura, tu movilidad y la fuerza del core con sesiones guiadas en grupos reducidos."
            />
          </Reveal>

          <div className="service__grid">
            <Reveal>
              <h2 className="service__intro-title">Pilates para todos los niveles</h2>
              <p className="service__note service__note--tight">
                Trabajo técnico centrado en el control postural, la movilidad y la fuerza del core
                para que avances con seguridad, dentro de los bonos de clase.
              </p>

              <div className="service__mini-grid">
                {focuses.map((focus, index) => (
                  <Reveal
                    as="article"
                    key={focus.title}
                    className="mini-card"
                    delay={index * 80}
                  >
                    <h3>{focus.title}</h3>
                    <p>{focus.text}</p>
                  </Reveal>
                ))}
              </div>
            </Reveal>

            <Reveal as="figure" className="service__figure service__figure--short" delay={80}>
              <GlowMedia className="service__figure__glow" variant="flow">
                <TiltMedia>
                  <img
                    src="/imagenes/pilates.webp"
                    alt="Clase de pilates en el gimnasio Atlas Center de Ciudad Real"
                    loading="lazy"
                    decoding="async"
                    width="1280"
                    height="853"
                  />
                </TiltMedia>
              </GlowMedia>
            </Reveal>
          </div>

          <Reveal className="service__block service__block--card">
            <h2>Qué trabajamos en cada sesión</h2>
            <ul className="service__list">
              <li>Activación del suelo pélvico y del transverso abdominal.</li>
              <li>Respiración y control del movimiento en cada repetición.</li>
              <li>Mejora de la flexibilidad funcional y de la estabilidad lumbar.</li>
              <li>Corrección y acompañamiento técnico durante toda la clase.</li>
            </ul>
          </Reveal>

          <Reveal as="p" className="service__note">
            Consulta <Link to="/tarifas-horarios">tarifas y horarios</Link> o visita{' '}
            <Link to="/contacto">contacto</Link> para reservar tu clase.
          </Reveal>
        </div>
      </section>
    </PageShell>
  )
}

export default PilatesPage
