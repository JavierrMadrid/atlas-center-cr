import './GlowMedia.css'

function GlowMedia({ className = '', variant = 'flow', children }) {
  return (
    <div className={`glow-media glow-media--${variant} ${className}`.trim()}>
      {children}
    </div>
  )
}

export default GlowMedia
