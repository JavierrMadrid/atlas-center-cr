import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Icon from '../ui/Icon'
import { RouteNavLink } from '../ui/RouteLink'
import ScrollProgress from '../ui/ScrollProgress'
import { toTelHref, toWhatsAppHref } from '../../utils/phone'
import { getOpeningStatus } from '../../utils/openingStatus'

const pageLinks = [
  { to: '/', label: 'Inicio', icon: 'home' },
  { to: '/equipo', label: 'Equipo', icon: 'team' },
  { to: '/fisioterapia', label: 'Fisioterapia', icon: 'physio' },
  { to: '/pilates', label: 'Pilates', icon: 'pilates' },
  { to: '/tarifas-horarios', label: 'Tarifas y horarios', icon: 'pricing' },
  { to: '/contacto', label: 'Contacto', icon: 'contact' },
]

const INSTAGRAM_URL = 'https://www.instagram.com/atlascentercr?igsh=MXZlYXRzeHV1ejBlOA=='
const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61586132360765&locale=es_ES'

const buildSocialLinks = (phone) => {
  const whatsappHref = toWhatsAppHref(phone)

  return [
    { label: 'Instagram', href: INSTAGRAM_URL, icon: 'instagram' },
    ...(whatsappHref ? [{ label: 'WhatsApp', href: whatsappHref, icon: 'whatsapp' }] : []),
    { label: 'Facebook', href: FACEBOOK_URL, icon: 'facebook' },
  ]
}

function SiteHeader({ brandName, brandLogoSrc, phone, schedule }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const location = useLocation()
  const [previousPath, setPreviousPath] = useState(location.pathname)
  const [openingStatus, setOpeningStatus] = useState(null)
  const drawerRef = useRef(null)

  const closeMenu = () => setIsMenuOpen(false)
  const toggleMenu = () => setIsMenuOpen((value) => !value)

  if (previousPath !== location.pathname) {
    setPreviousPath(location.pathname)
    setIsMenuOpen(false)
  }

  // Estado en vivo del horario: se calcula tras montar para no romper la
  // hidratación SSR y se refresca cada minuto.
  useEffect(() => {
    if (!schedule) {
      return undefined
    }

    const updateStatus = () => {
      setOpeningStatus(getOpeningStatus(schedule, new Date()))
    }

    updateStatus()
    const intervalId = window.setInterval(updateStatus, 60_000)

    return () => window.clearInterval(intervalId)
  }, [schedule])

  // <dialog> + showModal(): el navegador se encarga del top layer, del fondo
  // inerte, de Esc y de devolver el foco al botón que lo abrió.
  useEffect(() => {
    const dialog = drawerRef.current

    if (!dialog) {
      return
    }

    if (isMenuOpen && !dialog.open) {
      dialog.showModal()
    }

    if (!isMenuOpen && dialog.open) {
      dialog.close()
    }
  }, [isMenuOpen])

  // Esc: el cierre lo decide el navegador; solo sincronizamos el estado.
  useEffect(() => {
    const dialog = drawerRef.current

    if (!dialog) {
      return undefined
    }

    const onCancel = (event) => {
      event.preventDefault()
      setIsMenuOpen(false)
    }

    dialog.addEventListener('cancel', onCancel)

    return () => dialog.removeEventListener('cancel', onCancel)
  }, [])

  // Al pasar a desktop con el cajón abierto, el cajón deja de tener sentido.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1101px)')
    const onChange = (event) => {
      if (event.matches) {
        setIsMenuOpen(false)
      }
    }

    query.addEventListener('change', onChange)

    return () => query.removeEventListener('change', onChange)
  }, [])

  const telHref = toTelHref(phone)
  const socialLinks = buildSocialLinks(phone)

  const renderLinks = () =>
    pageLinks.map((link) => (
      <RouteNavLink
        key={link.to}
        className={({ isActive }) =>
          isActive ? 'site-header__link site-header__link--active' : 'site-header__link'
        }
        to={link.to}
        onClick={closeMenu}
      >
        <span className="site-header__link-icon" aria-hidden="true">
          <Icon name={link.icon} size={20} />
        </span>
        <span>{link.label}</span>
      </RouteNavLink>
    ))

  return (
    <header className="site-header">
      <ScrollProgress />
      <RouteNavLink className="site-header__brand" to="/" onClick={closeMenu}>
        {brandLogoSrc ? (
          <img
            className="site-header__brand-icon"
            src={brandLogoSrc}
            alt=""
            width="38"
            height="38"
            decoding="async"
            aria-hidden="true"
          />
        ) : (
          <span className="site-header__brand-icon site-header__brand-icon--fallback" aria-hidden="true">
            A
          </span>
        )}
        <span>{brandName}</span>
      </RouteNavLink>

      <nav className="site-header__nav" aria-label="Secciones principales">
        {renderLinks()}
      </nav>

      <div className="site-header__right">
        {openingStatus ? (
          <span
            className={`live-status site-header__status live-status--${
              openingStatus.open ? 'open' : 'closed'
            }`}
          >
            <span className="live-status__dot" aria-hidden="true" />
            <span className="live-status__text">{openingStatus.label}</span>
          </span>
        ) : null}
        <nav className="site-header__social" aria-label="Redes sociales">
          {socialLinks.slice(0, 2).map((link) => (
            <a
              key={link.label}
              className="site-header__social-link"
              href={link.href}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={link.label}
              title={link.label}
            >
              <Icon name={link.icon} size={20} />
            </a>
          ))}
        </nav>
      </div>

      <button
        type="button"
        className="site-header__menu-toggle"
        aria-expanded={isMenuOpen}
        aria-controls="site-mobile-menu"
        aria-haspopup="dialog"
        aria-label={isMenuOpen ? 'Cerrar menú principal' : 'Abrir menú principal'}
        onClick={toggleMenu}
      >
        <Icon name={isMenuOpen ? 'close' : 'menu'} size={22} />
      </button>

      {/* Menú móvil: en desktop el elemento no se abre y su contenido no existe
          en el flujo, así que no duplica landmarks para lectores de pantalla. */}
      <dialog
        ref={drawerRef}
        id="site-mobile-menu"
        className="site-header__drawer"
        aria-label="Menú principal"
        onClick={(event) => {
          if (event.target === drawerRef.current) closeMenu()
        }}
      >
        <button
          type="button"
          className="site-header__menu-close"
          onClick={closeMenu}
          aria-label="Cerrar menú"
        >
          <Icon name="close" size={20} />
        </button>

        <nav className="site-header__menu-nav" aria-label="Secciones principales">
          {renderLinks()}
        </nav>

        <nav className="site-header__menu-social" aria-label="Redes sociales">
          {socialLinks.map((link) => (
            <a
              key={link.label}
              className="site-header__social-link"
              href={link.href}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={link.label}
              title={link.label}
              onClick={closeMenu}
            >
              <Icon name={link.icon} size={20} />
            </a>
          ))}
        </nav>

        {phone ? (
          <a className="btn btn--primary btn--block site-header__menu-cta" href={telHref}>
            <Icon name="phone" size={16} className="btn__icon" />
            Llamar al gimnasio
          </a>
        ) : null}
      </dialog>
    </header>
  )
}

export default SiteHeader
