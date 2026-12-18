import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import SiteFooter from './components/layout/SiteFooter'
import SiteHeader from './components/layout/SiteHeader'
import ContactFloating from './components/layout/ContactFloating'
import RouteSeo from './components/seo/RouteSeo'
import { localAdminContent } from './config/localAdminContent'
import HomePage from './pages/HomePage'
import TeamPage from './pages/TeamPage'
import FisioterapiaPage from './pages/FisioterapiaPage'
import PilatesPage from './pages/PilatesPage'
import PricingPage from './pages/PricingPage'
import ContactPage from './pages/ContactPage'
import NotFoundPage from './pages/NotFoundPage'

const HEADER_OFFSET_PX = 88

// El objetivo del hash puede tardar varios frames en existir; reintentamos en
// vez de desistir al primer frame.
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

function App() {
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
