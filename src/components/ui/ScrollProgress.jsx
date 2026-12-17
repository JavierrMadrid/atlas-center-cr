import { useEffect, useState } from 'react'

function ScrollProgress() {
  // Render inicial estable (0) para SSR; el valor real llega tras montar.
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let frameId = 0

    const updateProgress = () => {
      frameId = 0
      const documentElement = document.documentElement
      const scrollTop = window.scrollY || documentElement.scrollTop || 0
      const scrollable = documentElement.scrollHeight - window.innerHeight
      const nextProgress =
        scrollable > 0 ? Math.min(1, Math.max(0, scrollTop / scrollable)) : 0

      setProgress(nextProgress)
    }

    const requestUpdate = () => {
      if (frameId) {
        return
      }

      frameId = window.requestAnimationFrame(updateProgress)
    }

    updateProgress()
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate, { passive: true })

    return () => {
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)

      if (frameId) {
        window.cancelAnimationFrame(frameId)
      }
    }
  }, [])

  return (
    <div className="scroll-progress" aria-hidden="true">
      <span className="scroll-progress__bar" style={{ transform: `scaleX(${progress})` }} />
    </div>
  )
}

export default ScrollProgress
