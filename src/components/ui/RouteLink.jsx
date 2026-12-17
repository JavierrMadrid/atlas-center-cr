import { Link, NavLink } from 'react-router-dom'

export function RouteLink({ to, ...rest }) {
  return <Link to={to} {...rest} />
}

export function RouteNavLink({ to, ...rest }) {
  return <NavLink to={to} {...rest} />
}
