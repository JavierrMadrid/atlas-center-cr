import PageShell from '../components/layout/PageShell'
import { Link } from 'react-router-dom'
import PriceMarquee from '../components/ui/PriceMarquee'
import GlowMedia from '../components/ui/GlowMedia'
import TiltMedia from '../components/ui/TiltMedia'
import Reveal from '../components/ui/Reveal'
import SectionHeading from '../components/ui/SectionHeading'

function FisioterapiaPage({ content }) {
  const physiotherapyPrices = Array.isArray(content?.physiotherapyPrices)
    ? content.physiotherapyPrices
    : []

  return (
    <PageShell>
      <section className="section">
        <div className="container">
          <Reveal>
            <SectionHeading
              level="h1"
              title="Fisioterapia deportiva en Ciudad Real"
              description="Fisioterapia deportiva y recuperación funcional en Atlas Center. Tratamos lesiones, prevenimos recaídas y readaptamos a personas activas para que vuelvan a entrenar con seguridad."
            />
          </Reveal>

          <div className="service__grid">
            <Reveal>
              <h2 className="service__intro-title">Prevención, tratamiento y readaptación</h2>
              <p className="service__note service__note--tight">
                Valoración, tratamiento y readaptación para volver a entrenar con seguridad y con
                menos dolor.
              </p>

              <div className="service__mini-grid">
                <Reveal as="article" className="mini-card" delay={0}>
                  <h3>Prevención</h3>
                  <p>Prevención de lesiones en entrenamiento y actividad diaria.</p>
                </Reveal>
                <Reveal as="article" className="mini-card" delay={80}>
                  <h3>Tratamiento</h3>
                  <p>Molestias musculares y articulares frecuentes con enfoque funcional.</p>
                </Reveal>
                <Reveal as="article" className="mini-card" delay={160}>
                  <h3>Readaptación</h3>
                  <p>Plan para retomar el entrenamiento personal o en grupo con confianza.</p>
                </Reveal>
                <Reveal as="article" className="mini-card" delay={240}>
                  <h3>Movilidad</h3>
                  <p>Mejora del rango de movimiento, el control postural y la calidad gestual.</p>
                </Reveal>
              </div>
            </Reveal>

            <Reveal as="figure" className="service__figure service__figure--short" delay={80}>
              <GlowMedia className="service__figure__glow" variant="flow">
                <TiltMedia>
                  <img
                    src="/imagenes/fisio.webp"
                    alt="Sesión de fisioterapia deportiva en el gimnasio Atlas Center de Ciudad Real"
                    loading="lazy"
                    decoding="async"
                    width="1280"
                    height="853"
                  />
                </TiltMedia>
              </GlowMedia>
            </Reveal>
          </div>

          <Reveal className="service__block">
            <h2>Tarifas de fisioterapia</h2>
            <PriceMarquee prices={physiotherapyPrices} variant="row" />
          </Reveal>

          <Reveal as="p" className="service__note">
            Puedes escribirnos desde <Link to="/contacto">contacto</Link> para una primera
            orientación.
          </Reveal>
        </div>
      </section>
    </PageShell>
  )
}

export default FisioterapiaPage