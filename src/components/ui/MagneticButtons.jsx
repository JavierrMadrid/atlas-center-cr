import { useEffect } from 'react'
import './MagneticButtons.css'

const MAGNETIC_SELECTOR = [
  '.btn:not(.btn--quiet):not(:disabled)',
  '.contact-float__action',
  '.contact-float__pill',
  '.contact-float__bar-action',
].join(', ')

const MAGNETIC_PROPERTIES = ['--mag-x', '--mag-y', '--mag-sheen']
const MAX_OFFSET_PX = 4

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

function clearMagnetic(node) {
  if (!node) {
    return
  }

  for (const property of MAGNETIC_PROPERTIES) {
    node.style.removeProperty(property)
  }
}

function MagneticButtons() {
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

    const resetCurrent = () => {
      if (frame) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }

      pendingEvent = null
      clearMagnetic(currentTarget)
      currentTarget = null
    }

    const flush = () => {
      frame = 0
      const event = pendingEvent
      pendingEvent = null

      if (!event || event.pointerType === 'touch') {
        return
      }

      const target =
        event.target instanceof Element ? event.target.closest(MAGNETIC_SELECTOR) : null

      if (currentTarget && currentTarget !== target) {
        clearMagnetic(currentTarget)
      }

      currentTarget = target

      if (!target) {
        return
      }

      const rect = target.getBoundingClientRect()

      if (!rect.width || !rect.height) {
        return
      }

      const relX = clamp(event.clientX - rect.left, 0, rect.width)
      const relY = clamp(event.clientY - rect.top, 0, rect.height)
      const normalizedX = clamp((relX / rect.width) * 2 - 1, -1, 1)
      const normalizedY = clamp((relY / rect.height) * 2 - 1, -1, 1)
      const offsetX = normalizedX * MAX_OFFSET_PX
      const offsetY = normalizedY * MAX_OFFSET_PX
      const sheen = clamp(relX / rect.width, 0, 1)

      target.style.setProperty('--mag-x', `${offsetX.toFixed(2)}px`)
      target.style.setProperty('--mag-y', `${offsetY.toFixed(2)}px`)
      target.style.setProperty('--mag-sheen', sheen.toFixed(3))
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

      if (next instanceof Element && next.closest(MAGNETIC_SELECTOR) === currentTarget) {
        return
      }

      resetCurrent()
    }

    const onPointerEnd = () => {
      resetCurrent()
    }

    const attach = () => {
      if (attached) {
        return
      }

      attached = true
      document.addEventListener('pointermove', onPointerMove, { passive: true })
      document.addEventListener('pointerout', onPointerOut, { passive: true })
      document.addEventListener('pointerleave', onPointerEnd, { passive: true })
      document.addEventListener('pointercancel', onPointerEnd, { passive: true })
    }

    const detach = () => {
      if (!attached) {
        return
      }

      attached = false
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerout', onPointerOut)
      document.removeEventListener('pointerleave', onPointerEnd)
      document.removeEventListener('pointercancel', onPointerEnd)
      resetCurrent()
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

export default MagneticButtons
