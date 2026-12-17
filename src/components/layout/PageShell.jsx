import MagneticButtons from '../ui/MagneticButtons'
import Spotlight from '../ui/Spotlight'

function PageShell({ className = '', children }) {
  const classes = ['page-shell', className].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      <Spotlight />
      <MagneticButtons />
      {children}
    </div>
  )
}

export default PageShell
