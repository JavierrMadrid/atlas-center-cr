import { Suspense, lazy, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import SiteFooter from './components/layout/SiteFooter'
import SiteHeader from './components/layout/SiteHeader'
import ContactFloating from './components/layout/ContactFloating'
import RouteSeo from './components/seo/RouteSeo'
import { localAdminContent } from './config/localAdminContent'

// Carga bajo demanda, pero con el mapa a mano: así podemos precargar la ruta
// antes del clic y que la View Transition tenga contenido que capturar.
const pageLoaders = {
  '/': () => import('./pages/HomePage'),
  '/equipo': () => import('./pages/TeamPage'),
  '/fisioterapia': () => import('./pages/FisioterapiaPage'),
  '/pilates': () => import('./pages/PilatesPage'),
  '/tarifas-horarios': () => import('./pages/PricingPage'),
  '/contacto': () => import('./pages/ContactPage'),
}

const HomePage = lazy(pageLoaders['/'])
const PricingPage = lazy(pageLoaders['/tarifas-horarios'])
const ContactPage = lazy(pageLoaders['/contacto'])
const TeamPage = lazy(pageLoaders['/equipo'])
const FisioterapiaPage = lazy(pageLoaders['/fisioterapia'])
const PilatesPage = lazy(pageLoaders['/pilates'])
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

const preloadRoute = (pathname) => {
  const loader = pageLoaders[pathname]
  if (loader) loader().catch(() => {})
}

const pathnameOf = (href) => {
  try {
    const url = new URL(href, window.location.origin)
    return url.origin === window.location.origin ? url.pathname.replace(/\/+$/, '') || '/' : null
  } catch {
    return null
  }
}

const HEADER_OFFSET_PX = 88

// Las rutas son lazy: tras navegar, el objetivo del hash puede tardar varios
// frames en existir. Reintentamos en vez de desistir al primer frame.
const HASH_TARGET_MAX_FRAMES = 60

const hasReducedMotionPreference = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function ScrollToHash() {
  const location = useLocation()

  useEffect(() => {
    const behavior = hasReducedMotionPreference() ? 'auto' : 'smooth'

    if (!location.hash) {
      window.scrollTo({ top: 0, behavior })
      return undefined
    }

    const sectionId = location.hash.replace('#', '')
    let frameId = 0
    let attempts = 0

    const scrollToTarget = () => {
      const element = document.getElementById(sectionId)

      if (!element) {
        attempts += 1

        if (attempts < HASH_TARGET_MAX_FRAMES) {
          frameId = window.requestAnimationFrame(scrollToTarget)
        } else {
          // El objetivo nunca apareció: al menos no dejamos al usuario
          // donde estaba la página anterior.
          window.scrollTo({ top: 0, behavior: 'auto' })
        }

        return
      }

      const targetTop =
        element.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET_PX

      window.scrollTo({ top: Math.max(targetTop, 0), behavior })
    }

    frameId = window.requestAnimationFrame(scrollToTarget)

    return () => {
      window.cancelAnimationFrame(frameId)
    }
  }, [location.hash, location.pathname])

  return null
}

// Precarga por intención: cuando el puntero entra en un enlace interno o el
// foco llega a él, el trozo de esa ruta ya está en caché antes del clic.
// También en reposo, para que el primer toque en móvil no dependa del hover.
function useRoutePrefetch() {
  useEffect(() => {
    const onIntent = (event) => {
      const anchor = event.target?.closest?.('a[href]')
      if (!anchor) return
      const pathname = pathnameOf(anchor.href)
      if (pathname) preloadRoute(pathname)
    }

    document.addEventListener('pointerover', onIntent, { passive: true })
    document.addEventListener('focusin', onIntent)

    const idle = 'requestIdleCallback' in window
      ? window.requestIdleCallback(() => Object.values(pageLoaders).forEach((load) => load().catch(() => {})), { timeout: 2500 })
      : window.setTimeout(() => Object.values(pageLoaders).forEach((load) => load().catch(() => {})), 2000)

    return () => {
      document.removeEventListener('pointerover', onIntent)
      document.removeEventListener('focusin', onIntent)
      if ('cancelIdleCallback' in window) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
    }
  }, [])
}

function App() {
  useRoutePrefetch()

  const { brand, contact, contactPage, legalItems, schedule } = localAdminContent

  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>

      <SiteHeader
        brandName={brand.name}
        brandLogoSrc={brand.headerLogoSrc}
        phone={contactPage.phones?.[0]}
        schedule={schedule}
      />
      <ScrollToHash />
      <RouteSeo brand={brand} contactPage={contactPage} schedule={schedule} />

      <main className="site-main" id="contenido" tabIndex={-1}>
        <Suspense fallback={<div className="main-loading" role="status">Cargando contenido...</div>}>
          <Routes>
            <Route path="/" element={<HomePage content={localAdminContent} />} />
            <Route path="/equipo" element={<TeamPage content={localAdminContent} />} />
            <Route path="/fisioterapia" element={<FisioterapiaPage content={localAdminContent} />} />
            <Route path="/pilates" element={<PilatesPage />} />
            <Route path="/pilates-zenn" element={<Navigate to="/pilates" replace />} />
            <Route path="/pilates-yoga" element={<Navigate to="/pilates" replace />} />
            <Route path="/tarifas-horarios" element={<PricingPage content={localAdminContent} />} />
            <Route path="/contacto" element={<ContactPage content={localAdminContent} />} />
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      <SiteFooter
        brand={brand}
        contactPage={contactPage}
        legalItems={legalItems}
        schedule={schedule}
      />

      <ContactFloating contact={contact} schedule={schedule} />
    </>
  )
}

export default App