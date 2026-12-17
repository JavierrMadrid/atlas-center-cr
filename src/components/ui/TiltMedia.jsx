import './TiltMedia.css'

function TiltMedia({ className = '', children, ...rest }) {
  return (
    <div className={`tilt-media ${className}`.trim()} {...rest}>
      {children}
    </div>
  )
}

export default TiltMedia
