import { flushSync } from 'react-dom'
import { Link, NavLink, useLocation, useNavigate, useResolvedPath } from 'react-router-dom'

/**
 * Enlaces internos con View Transition.
 *
 * React Router solo ejecuta `document.startViewTransition` en modo data router
 * (createBrowserRouter); con <BrowserRouter> declarativo la prop `viewTransition`
 * se ignora silenciosamente. Este wrapper hace el trabajo: intercepta el clic y
 * envuelve la navegación en una transición del navegador.
 *
 * - Sin startViewTransition, o con modificadores (ctrl/cmd/shift/alt, botón
 *   central) o target externo: se comporta como un <Link> normal.
 * - Con hash (#seccion) no animamos: el salto de scroll quedaría feo.
 */
function useViewTransitionNavigate(to) {
  const navigate = useNavigate()
  const location = useLocation()
  const resolved = useResolvedPath(to)

  const target = `${resolved.pathname}${resolved.search}${resolved.hash}`

  const shouldAnimate = (event) =>
    typeof document !== 'undefined' &&
    typeof document.startViewTransition === 'function' &&
    event.button === 0 &&
    !event.defaultPrevented &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    !resolved.hash &&
    target !== `${location.pathname}${location.search}`

  const run = (event, onClick) => {
    onClick?.(event)

    if (!shouldAnimate(event)) {
      return
    }

    event.preventDefault()

    document.startViewTransition(() => {
      // flushSync: React debe haber pintado el destino antes de que el
      // navegador capture el estado "nuevo" de la transición.
      flushSync(() => navigate(target))
    })
  }

  return run
}

export function RouteLink({ to, onClick, ...rest }) {
  const handleClick = useViewTransitionNavigate(to)

  return <Link to={to} onClick={(event) => handleClick(event, onClick)} {...rest} />
}

export function RouteNavLink({ to, onClick, ...rest }) {
  const handleClick = useViewTransitionNavigate(to)

  return <NavLink to={to} onClick={(event) => handleClick(event, onClick)} {...rest} />
}
