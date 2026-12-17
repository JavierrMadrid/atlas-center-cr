import { Link } from 'react-router-dom'
import PageShell from '../components/layout/PageShell'
import Reveal from '../components/ui/Reveal'
import SectionHeading from '../components/ui/SectionHeading'

function NotFoundPage() {
  return (
    <PageShell>
      <section className="section">
        <div className="container">
          <Reveal>
            <SectionHeading
              level="h1"
              title="Página no encontrada"
              description="La URL que has abierto no existe o ha cambiado."
            />
          </Reveal>
          <Reveal as="p" className="service__note service__note--first" delay={80}>
            Puedes volver al <Link to="/">inicio</Link> o consultar{' '}
            <Link to="/tarifas-horarios">tarifas y horarios</Link>.
          </Reveal>
        </div>
      </section>
    </PageShell>
  )
}

export default NotFoundPage