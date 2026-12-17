import BorderGlow from './BorderGlow'
import './GlowMedia.css'

const DEFAULT_GLOW = {
  edgeSensitivity: 28,
  glowColor: '84 60 45',
  backgroundColor: 'var(--ink-850)',
  borderRadius: 20,
  glowRadius: 32,
  glowIntensity: 0.75,
  coneSpread: 24,
  fillOpacity: 0.34,
  colors: ['#7daa4f', '#4d7c28', '#9cc26a'],
}

function GlowMedia({ className = '', variant = 'flow', children, ...glowProps }) {
  return (
    <BorderGlow
      className={`glow-media glow-media--${variant} ${className}`.trim()}
      {...DEFAULT_GLOW}
      {...glowProps}
    >
      {children}
    </BorderGlow>
  )
}

export default GlowMedia
