import { Link } from 'react-router-dom'
import Icon from '../ui/Icon'
import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'
import WeeklyAgenda from '../ui/WeeklyAgenda'

function PricingScheduleSection({
  pricingPlans,
  pricingPolicy,
  schedule,
  headingLevel = 'h2',
  headingTitle = 'Tarifas y horarios',
  headingDescription,
}) {
  // Los títulos de grupo deben quedar justo debajo del encabezado de la sección.
  const GroupTitle = headingLevel === 'h1' ? 'h2' : 'h3'

  const normalizePlanName = (name) =>
    name
      .replace(/^\s*grupos reducidos\s*-\s*/i, '')
      .replace(/^\s*(entrenamiento\s*)?guiad[oa]s?\s*-\s*/i, '')
      .replace(/^\s*solo open\s*-\s*/i, '')
      .replace(/^\s*open\s*-\s*/i, '')
      .trim()

  const allPlans = Array.isArray(pricingPlans) ? pricingPlans : []
  const guidedPlans = allPlans.filter((plan) => /grupos reducidos|guiad[oa]s?/i.test(plan.name))
  const openPlans = allPlans.filter((plan) => /solo open|\bopen\b/i.test(plan.name))
  const otherPlans = allPlans.filter(
    (plan) => !guidedPlans.includes(plan) && !openPlans.includes(plan),
  )

  const planGroups = [
    {
      key: 'guided',
      id: 'tarifas-grupos-reducidos',
      title: 'Entrenamiento guiado',
      plans: guidedPlans,
    },
    {
      key: 'open',
      id: 'tarifas-solo-open',
      title: 'Sala open',
      plans: [...openPlans, ...otherPlans],
    },
  ].filter((group) => group.plans.length > 0)

  const scheduleRows = Array.isArray(schedule) ? schedule : []

  return (
    <section id="tarifas-horarios" className="section">
      <div className="container">
        <div className="pricing__layout">
          <div>
            <Reveal>
              <SectionHeading
                level={headingLevel}
                title={headingTitle}
                description={headingDescription}
              />
            </Reveal>

            {planGroups.length === 0 ? (
              <p className="service__note">
                No hay tarifas publicadas todavía. Escríbenos desde{' '}
                <Link to="/contacto">contacto</Link> y te informamos.
              </p>
            ) : null}

            {planGroups.map((group, groupIndex) => (
              <Reveal key={group.key} className="pricing__group" delay={groupIndex * 90}>
                <GroupTitle className="pricing__group-title" id={group.id}>
                  {group.title}
                </GroupTitle>
                <div className="pricing__grid">
                  {group.plans.map((plan, planIndex) => {
                    const planLabel = normalizePlanName(plan.name)
                    const features = Array.isArray(plan.features) ? plan.features : []

                    return (
                      <Reveal
                        as="article"
                        key={plan.name}
                        className="price-card"
                        delay={planIndex * 80}
                      >
                        <span className="price-card__name">{planLabel}</span>
                        <span className="price-card__price">
                          {plan.price || 'Consultar'}
                          {plan.period ? (
                            <span className="price-card__period">{plan.period}</span>
                          ) : null}
                        </span>
                        {plan.bonuses ? (
                          <span className="price-card__bonuses">{plan.bonuses}</span>
                        ) : null}
                        {features.length ? (
                          <ul className="price-card__features">
                            {features.map((feature) => (
                              <li key={feature}>
                                <Icon name="check" size={14} aria-hidden="true" />
                                <span>{feature}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="price-card__details">
                            {plan.details || 'Consulta las condiciones en el gimnasio.'}
                          </p>
                        )}
                      </Reveal>
                    )
                  })}
                </div>
              </Reveal>
            ))}
          </div>

          <div>
            {scheduleRows.length === 0 ? (
              <Reveal as="p" className="service__note" delay={80}>
                Horarios no disponibles. Consúltanos.
              </Reveal>
            ) : (
              <Reveal delay={80}>
                <WeeklyAgenda schedule={schedule} variant="full" />
              </Reveal>
            )}
            {pricingPolicy ? (
              <Reveal as="p" className="service__note" delay={160}>
                {pricingPolicy}
              </Reveal>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

export default PricingScheduleSection
