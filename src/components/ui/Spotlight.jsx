import { useEffect } from 'react'

const SPOTLIGHT_SELECTOR = [
  '[data-spotlight]',
  '.price-card',
  '.modalities__card',
  '.mini-card',
  '.service__block--card',
  '.contact__block',
  '.trainer-card',
  '.flip-card',
].join(', ')

const SPOT_PROPERTIES = ['--spot-x', '--spot-y']

function clearSpotlight(node) {
  if (!node) {
    return
  }

  for (const property of SPOT_PROPERTIES) {
    node.style.removeProperty(property)
  }
}

function Spotlight() {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return undefined
    }

    const hoverQuery = window.matchMedia('(hover: hover)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    let attached = false
    let frame = 0
    let pendingEvent = null
    let currentTarget = null

    const flush = () => {
      frame = 0
      const event = pendingEvent
      pendingEvent = null

      if (!event || event.pointerType === 'touch') {
        return
      }

      const target =
        event.target instanceof Element ? event.target.closest(SPOTLIGHT_SELECTOR) : null

      if (currentTarget && currentTarget !== target) {
        clearSpotlight(currentTarget)
      }

      currentTarget = target

      if (!target) {
        return
      }

      const rect = target.getBoundingClientRect()

      if (!rect.width || !rect.height) {
        return
      }

      const x = Math.min(Math.max(event.clientX - rect.left, 0), rect.width)
      const y = Math.min(Math.max(event.clientY - rect.top, 0), rect.height)

      target.style.setProperty('--spot-x', `${x.toFixed(1)}px`)
      target.style.setProperty('--spot-y', `${y.toFixed(1)}px`)
    }

    const onPointerMove = (event) => {
      if (event.pointerType === 'touch') {
        return
      }

      // Guardamos el último evento y lo procesamos una sola vez por frame.
      pendingEvent = event

      if (frame) {
        return
      }

      frame = window.requestAnimationFrame(flush)
    }

    const onPointerOut = (event) => {
      if (!currentTarget) {
        return
      }

      const next = event.relatedTarget

      if (next instanceof Node && currentTarget.contains(next)) {
        return
      }

      if (next instanceof Element && next.closest(SPOTLIGHT_SELECTOR) === currentTarget) {
        return
      }

      clearSpotlight(currentTarget)
      currentTarget = null
    }

    const onDocumentPointerLeave = () => {
      clearSpotlight(currentTarget)
      currentTarget = null
    }

    const attach = () => {
      if (attached) {
        return
      }

      attached = true
      document.addEventListener('pointermove', onPointerMove, { passive: true })
      document.addEventListener('pointerout', onPointerOut, { passive: true })
      document.addEventListener('pointerleave', onDocumentPointerLeave, { passive: true })
    }

    const detach = () => {
      if (!attached) {
        return
      }

      attached = false
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerout', onPointerOut)
      document.removeEventListener('pointerleave', onDocumentPointerLeave)

      if (frame) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }

      pendingEvent = null
      clearSpotlight(currentTarget)
      currentTarget = null
    }

    const sync = () => {
      if (hoverQuery.matches && !motionQuery.matches) {
        attach()
      } else {
        detach()
      }
    }

    const addQueryListener = (query) => {
      if (typeof query.addEventListener === 'function') {
        query.addEventListener('change', sync)
        return () => query.removeEventListener('change', sync)
      }

      query.addListener(sync)
      return () => query.removeListener(sync)
    }

    sync()
    const removeHoverListener = addQueryListener(hoverQuery)
    const removeMotionListener = addQueryListener(motionQuery)

    return () => {
      removeHoverListener()
      removeMotionListener()
      detach()
    }
  }, [])

  return null
}

export default Spotlight
