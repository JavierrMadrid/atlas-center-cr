import { Helmet } from 'react-helmet-async'
import { useLocation } from 'react-router-dom'
import { HERO_IMAGE_SRC } from '../../config/media'
import { localAdminContent } from '../../config/localAdminContent'
import { toE164 } from '../../utils/phone'

const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://atlas-center.com').replace(/\/$/, '')

const SOCIAL_LINKS = [
  'https://www.instagram.com/atlascentercr?igsh=MXZlYXRzeHV1ejBlOA==',
  'https://www.facebook.com/profile.php?id=61586132360765&locale=es_ES',
]

const PATH_LABELS = {
  '/': 'Inicio',
  '/equipo': 'Equipo',
  '/fisioterapia': 'Fisioterapia',
  '/pilates': 'Pilates',
  '/tarifas-horarios': 'Tarifas y horarios',
  '/contacto': 'Contacto',
}

const SEO_BY_PATH = {
  '/': {
    title: 'Atlas Center | Centro Deportivo en Ciudad Real',
    description:
      'Centro deportivo especializado en entrenamientos funcionales e híbridos en grupos reducidos. Ofrecemos fisioterapia, pilates y sala de entrenamiento libre en Ciudad Real. Consulta horarios y tarifas en Atlas Center.',
  },
  '/equipo': {
    title: 'Equipo de Entrenadores | Atlas Center Ciudad Real',
    description:
      'Conoce al equipo de Atlas Center: entrenadores personales y especialistas en entrenamiento guiado y fisioterapia para mejorar salud, fuerza y rendimiento.',
  },
  '/fisioterapia': {
    title: 'Fisioterapia Deportiva en Ciudad Real | Atlas Center',
    description:
      'Servicio de fisioterapia deportiva en Atlas Center, con recuperación funcional, readaptación y prevención de lesiones para deportistas y personas activas.',
  },
  '/pilates': {
    title: 'Clases de Pilates en Ciudad Real | Atlas Center',
    description:
      'Clases de pilates en Atlas Center para mejorar movilidad, control postural, respiración y fuerza del core con sesiones guiadas en grupos reducidos para todos los niveles.',
  },
  '/tarifas-horarios': {
    title: 'Tarifas y Horarios del Gimnasio | Atlas Center Ciudad Real',
    description:
      'Consulta tarifas y horarios de Atlas Center para entrenamiento funcional e híbrido en grupos reducidos, entrenamiento guiado, gimnasio open y pilates en Ciudad Real.',
  },
  '/contacto': {
    title: 'Contacto Atlas Center | Centro Deportivo en Ciudad Real',
    description:
      'Contacta con Atlas Center en Ciudad Real. Dirección, teléfonos, email y formulario para reservar entrenamiento, fisioterapia y clases guiadas.',
  },
  '/404': {
    title: 'Página no encontrada | Atlas Center',
    description: 'La página solicitada no existe. Explora los servicios de Atlas Center en Ciudad Real.',
  },
}

const normalizePathname = (pathname) => {
  if (typeof pathname !== 'string' || !pathname) {
    return '/'
  }

  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1)
  }

  return pathname
}

const toAbsoluteUrl = (value) => {
  if (!value) {
    return ''
  }

  return new URL(value, SITE_URL).toString()
}

const normalizePhone = (phone) => toE164(phone)

const DAY_TOKEN_TO_SCHEMA = {
  lunes: ['Monday'],
  martes: ['Tuesday'],
  miercoles: ['Wednesday'],
  miércoles: ['Wednesday'],
  jueves: ['Thursday'],
  viernes: ['Friday'],
  sabado: ['Saturday'],
  sábado: ['Saturday'],
  domingo: ['Sunday'],
}

const DAY_RANGES = [
  { start: 'lunes', end: 'viernes', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
  { start: 'lunes', end: 'sabado', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] },
  {
    start: 'lunes',
    end: 'domingo',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  },
]

const extractDays = (dayLabel) => {
  const normalized =
    typeof dayLabel === 'string'
      ? dayLabel
          .trim()
          .toLowerCase()
          .replace(/\./g, '')
          .replace(/\s+/g, ' ')
      : ''

  if (!normalized) {
    return []
  }

  for (const range of DAY_RANGES) {
    const rangePattern = new RegExp(`${range.start}\\s+a\\s+${range.end}`)

    if (rangePattern.test(normalized)) {
      return range.days
    }
  }

  for (const [token, schemaDays] of Object.entries(DAY_TOKEN_TO_SCHEMA)) {
    if (normalized.includes(token)) {
      return schemaDays
    }
  }

  return []
}

const extractHourRanges = (hours) => {
  const normalized = typeof hours === 'string' ? hours.trim() : ''

  if (!normalized) {
    return []
  }

  const ranges = []
  const matcher = normalized.matchAll(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/g)

  for (const match of matcher) {
    if (match[1] && match[2]) {
      ranges.push({ opens: match[1], closes: match[2] })
    }
  }

  return ranges
}

const getOpeningHoursSpecification = (schedule) => {
  if (!Array.isArray(schedule)) {
    return []
  }

  const specs = []

  for (const entry of schedule) {
    const days = extractDays(entry?.day)
    const ranges = extractHourRanges(entry?.hours)

    if (!days.length || !ranges.length) {
      continue
    }

    for (const range of ranges) {
      const opens = range.opens && range.opens.length === 5 ? `${range.opens}:00` : range.opens
      const closes = range.closes && range.closes.length === 5 ? `${range.closes}:00` : range.closes
      specs.push({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: days,
        opens,
        closes,
      })
    }
  }

  return specs
}

const getBreadcrumbSchema = (pathname, canonicalUrl) => {
  if (pathname === '/' || !PATH_LABELS[pathname]) {
    return null
  }

  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Inicio',
        item: `${SITE_URL}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: PATH_LABELS[pathname],
        item: canonicalUrl,
      },
    ],
  }
}

const getPilatesFaqSchema = () => ({
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: '¿Para quién son las clases de pilates de Atlas Center?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Las clases de pilates están adaptadas a todos los niveles. Trabajamos desde la técnica básica hasta ejercicios más exigentes, ajustando la intensidad a cada persona.',
      },
    },
    {
      '@type': 'Question',
      name: '¿Qué beneficios aporta el pilates?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'El pilates mejora el control postural, la movilidad, la respiración y la fuerza del core, con especial atención al suelo pélvico y al transverso abdominal.',
      },
    },
  ],
})

const DEFAULT_FISIOTERAPIA_PRICE_ANSWER =
  'La sesión suelta cuesta 35 € para socios y 40 € para no socios. También ofrecemos bono de 5 sesiones por 150 € (socios) o 175 € (no socios).'

const DEFAULT_TARIFAS_PRICE_ANSWER =
  'Las tarifas de grupos reducidos empiezan en 50 € al mes (plan Basic) y llegan a 110 € (plan Olympo). La sala open va desde 50 € (Base) hasta 60 € (Plus).'

const DEFAULT_PRICING_POLICY = 'Todos los bonos se deben gastar en un plazo máximo de 30 días.'

const parsePriceValue = (price) => {
  if (typeof price !== 'string') {
    return null
  }

  const match = price.match(/(\d+(?:[.,]\d+)?)\s*€/)

  if (!match) {
    return null
  }

  const value = Number(match[1].replace(',', '.'))
  return Number.isFinite(value) ? value : null
}

const formatPriceValue = (value) =>
  Number.isInteger(value) ? String(value) : value.toFixed(2).replace('.', ',')

const normalizePlanLabel = (name) =>
  typeof name === 'string'
    ? name
        .replace(/^\s*grupos reducidos\s*-\s*/i, '')
        .replace(/^\s*(entrenamiento\s*)?guiad[oa]s?\s*-\s*/i, '')
        .replace(/^\s*solo open\s*-\s*/i, '')
        .replace(/^\s*open\s*-\s*/i, '')
        .trim()
    : ''

const getFisioterapiaPriceAnswer = () => {
  const prices = Array.isArray(localAdminContent.physiotherapyPrices)
    ? localAdminContent.physiotherapyPrices
    : []
  const single = prices.find((entry) => /sesi[oó]n suelta/i.test(entry?.label ?? ''))
  const bundle = prices.find((entry) => /bono\s*5\s*sesiones/i.test(entry?.label ?? ''))

  if (
    single?.memberPrice &&
    single?.nonMemberPrice &&
    bundle?.memberPrice &&
    bundle?.nonMemberPrice
  ) {
    return `La sesión suelta cuesta ${single.memberPrice} para socios y ${single.nonMemberPrice} para no socios. También ofrecemos bono de 5 sesiones por ${bundle.memberPrice} (socios) o ${bundle.nonMemberPrice} (no socios).`
  }

  return DEFAULT_FISIOTERAPIA_PRICE_ANSWER
}

const getTarifasPriceAnswer = () => {
  const plans = Array.isArray(localAdminContent.pricingPlans)
    ? localAdminContent.pricingPlans
    : []
  const withPrice = plans
    .map((plan) => ({
      plan,
      label: normalizePlanLabel(plan?.name),
      value: parsePriceValue(plan?.price),
    }))
    .filter((entry) => entry.label && entry.value !== null)

  const guided = withPrice.filter((entry) => /grupos reducidos/i.test(entry.plan.name ?? ''))
  const open = withPrice.filter((entry) => /solo open/i.test(entry.plan.name ?? ''))
  const openBase = open.find((entry) => /^base$/i.test(entry.label))
  const openPlus = open.find((entry) => /^plus$/i.test(entry.label))

  if (!guided.length || !openBase || !openPlus) {
    return DEFAULT_TARIFAS_PRICE_ANSWER
  }

  const guidedMin = guided.reduce(
    (min, entry) => (entry.value < min.value ? entry : min),
    guided[0],
  )
  const guidedMax = guided.reduce(
    (max, entry) => (entry.value > max.value ? entry : max),
    guided[0],
  )

  return `Las tarifas de grupos reducidos empiezan en ${formatPriceValue(guidedMin.value)} € al mes (plan ${guidedMin.label}) y llegan a ${formatPriceValue(guidedMax.value)} € (plan ${guidedMax.label}). La sala open va desde ${formatPriceValue(openBase.value)} € (${openBase.label}) hasta ${formatPriceValue(openPlus.value)} € (${openPlus.label}).`
}

const getPricingPolicyAnswer = () => {
  const raw =
    typeof localAdminContent.pricingPolicy === 'string'
      ? localAdminContent.pricingPolicy.trim()
      : ''
  const policy = raw.replace(/[.\s]+$/, '')

  if (!policy) {
    return `${DEFAULT_PRICING_POLICY} desde la fecha de compra.`
  }

  return `${policy} desde la fecha de compra.`
}

const getFisioterapiaFaqSchema = () => ({
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: '¿Cuánto cuesta una sesión de fisioterapia deportiva en Ciudad Real?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: getFisioterapiaPriceAnswer(),
      },
    },
    {
      '@type': 'Question',
      name: '¿Tengo que ser socio de Atlas Center para recibir fisioterapia?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. El servicio de fisioterapia está abierto a socios y no socios. Las tarifas son distintas en cada caso, pero cualquier persona puede reservar sesión.',
      },
    },
    {
      '@type': 'Question',
      name: '¿Qué lesiones tratáis en la fisioterapia de Atlas Center?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Tratamos lesiones deportivas, molestias musculares y articulares, y readaptación funcional para volver a entrenar o a la actividad diaria con seguridad.',
      },
    },
  ],
})

const getTarifasFaqSchema = (contactPage) => {
  const phone = contactPage?.phones?.[0] || localAdminContent.contactPage?.phones?.[0] || '616 725 294'

  return {
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: '¿Cuánto cuesta entrenar en Atlas Center Ciudad Real?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: getTarifasPriceAnswer(),
        },
      },
      {
        '@type': 'Question',
        name: '¿Puedo probar una clase antes de apuntarme?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Sí. Ofrecemos una primera clase guiada para conocer tu nivel y proponerte una ruta de progresión. Escríbenos por el formulario de contacto o llámanos al ${phone}.`,
        },
      },
      {
        '@type': 'Question',
        name: '¿Cuánto tiempo tengo para gastar un bono?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: getPricingPolicyAnswer(),
        },
      },
    ],
  }
}

const SERVICE_BY_PATH = {
  '/fisioterapia': {
    '@type': 'Service',
    serviceType: 'Fisioterapia deportiva',
    description: 'Fisioterapia deportiva, recuperación funcional, readaptación y prevención de lesiones en Ciudad Real.',
    areaServed: { '@type': 'City', name: 'Ciudad Real' },
    provider: { '@id': `${SITE_URL}/#localbusiness` },
  },
  '/pilates': {
    '@type': 'Service',
    serviceType: 'Clases de pilates',
    description: 'Clases guiadas de pilates y trabajo de core en Ciudad Real.',
    areaServed: { '@type': 'City', name: 'Ciudad Real' },
    provider: { '@id': `${SITE_URL}/#localbusiness` },
  },
  '/tarifas-horarios': {
    '@type': 'Service',
    serviceType: 'Entrenamiento personal y en grupos reducidos',
    description: 'Entrenamiento funcional e híbrido guiado en grupos reducidos y sala open de musculación en Ciudad Real.',
    areaServed: { '@type': 'City', name: 'Ciudad Real' },
    provider: { '@id': `${SITE_URL}/#localbusiness` },
  },
  '/equipo': {
    '@type': 'Service',
    serviceType: 'Entrenamiento personal',
    description: 'Entrenadores personales, especialistas en pilates y fisioterapia en Ciudad Real.',
    areaServed: { '@type': 'City', name: 'Ciudad Real' },
    provider: { '@id': `${SITE_URL}/#localbusiness` },
  },
}

const FAQ_BY_PATH = {
  '/pilates': getPilatesFaqSchema,
  '/fisioterapia': getFisioterapiaFaqSchema,
  '/tarifas-horarios': getTarifasFaqSchema,
}

function RouteSeo({ brand, contactPage, schedule }) {
  const location = useLocation()
  const normalizedPathname = normalizePathname(location.pathname)
  // /404 se resuelve con la plantilla del buscador: siempre noindex, porque
  // 404.html se sirve para cualquier URL desconocida y no debe competir con la home.
  const isKnownPath = normalizedPathname !== '/404' && Boolean(SEO_BY_PATH[normalizedPathname])
  const seoPath = isKnownPath ? normalizedPathname : '/404'
  const pathSeo = SEO_BY_PATH[seoPath]
  // Sin barra final: es la forma que sirve el edge con 200 y la que usan los
  // enlaces internos. Una canónica con barra apuntaría a una URL que redirige.
  const canonicalUrl = `${SITE_URL}${seoPath === '/' ? '/' : seoPath}`
  const socialImage = toAbsoluteUrl(brand.socialImageSrc || '/imagenes/og-image.webp')
  const brandLogo = toAbsoluteUrl(brand.headerLogoSrc || '/imagenes/logo_simple.webp')
  const mapUrl = toAbsoluteUrl(contactPage.mapEmbedUrl)
  const openingHoursSpecification = getOpeningHoursSpecification(schedule)
  const robotsValue = isKnownPath
    ? 'index,follow,max-image-preview:large'
    : 'noindex,nofollow,noarchive,max-image-preview:large'
  const heroImagePath = HERO_IMAGE_SRC
  const shouldPreloadHeroImage = seoPath === '/'

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: brand.name,
        url: SITE_URL,
        logo: brandLogo,
        sameAs: SOCIAL_LINKS,
      },
      {
        '@type': ['LocalBusiness', 'HealthClub', 'ExerciseGym', 'SportsActivityLocation'],
        '@id': `${SITE_URL}/#localbusiness`,
        name: brand.name,
        image: socialImage,
        url: SITE_URL,
        telephone: normalizePhone(contactPage.phones?.[0] ?? ''),
        email: contactPage.email,
        priceRange: 'EUR',
        address: {
          '@type': 'PostalAddress',
          streetAddress: contactPage.address,
          addressLocality: 'Ciudad Real',
          postalCode: '13003',
          addressCountry: 'ES',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 38.984,
          longitude: -3.927,
        },
        hasMap: mapUrl || undefined,
        openingHoursSpecification: openingHoursSpecification.length
          ? openingHoursSpecification
          : undefined,
        sameAs: SOCIAL_LINKS,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: brand.name,
        url: SITE_URL,
      },
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        inLanguage: 'es',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#localbusiness` },
      },
      ...(getBreadcrumbSchema(seoPath, canonicalUrl)
        ? [{ ...getBreadcrumbSchema(seoPath, canonicalUrl) }]
        : []),
      ...(SERVICE_BY_PATH[seoPath] ? [SERVICE_BY_PATH[seoPath]] : []),
      ...(FAQ_BY_PATH[seoPath] ? [FAQ_BY_PATH[seoPath](contactPage)] : []),
    ],
  }

  return (
    <Helmet prioritizeSeoTags>
      <html lang="es" />
      <title>{pathSeo.title}</title>
      <meta name="description" content={pathSeo.description} />
      <meta name="robots" content={robotsValue} />
      <meta name="googlebot" content={robotsValue} />

      <meta property="og:type" content="website" />
      <meta property="og:locale" content="es_ES" />
      <meta property="og:site_name" content={brand.name} />
      <meta property="og:title" content={pathSeo.title} />
      <meta property="og:description" content={pathSeo.description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={socialImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={`${brand.name} en Ciudad Real`} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={pathSeo.title} />
      <meta name="twitter:description" content={pathSeo.description} />
      <meta name="twitter:image" content={socialImage} />
      <meta name="twitter:image:alt" content={`${brand.name} en Ciudad Real`} />

      {/* Array y no <>: Helmet recorre props.children con React.Children, que
          aplana arrays pero se salta los Fragment, y estas etiquetas se
          perderían en el prerender. */}
      {isKnownPath
        ? [
            <link key="canonical" rel="canonical" href={canonicalUrl} />,
            <link key="hreflang-es" rel="alternate" hrefLang="es-ES" href={canonicalUrl} />,
            <link key="hreflang-x" rel="alternate" hrefLang="x-default" href={canonicalUrl} />,
          ]
        : null}

      <link rel="preconnect" href="https://formspree.io" crossOrigin="anonymous" />
      <link rel="preconnect" href="https://www.google.com" crossOrigin="anonymous" />
      <link rel="dns-prefetch" href="https://maps.googleapis.com" />
      {shouldPreloadHeroImage ? (
        <link rel="preload" as="image" href={heroImagePath} fetchPriority="high" />
      ) : null}

      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
    </Helmet>
  )
}

export default RouteSeo
