import Spotlight from '../ui/Spotlight'

function PageShell({ className = '', children }) {
  const classes = ['page-shell', className].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      <Spotlight />
      {children}
    </div>
  )
}

export default PageShell
