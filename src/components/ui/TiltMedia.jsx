import { useEffect, useRef } from 'react'
import './TiltMedia.css'
import '../../styles/motion-extras.css'

const MAX_TILT_DEG = 3.5
const MAX_SHIFT_PX = 8

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

function TiltMedia({ className = '', children, ...rest }) {
  const ref = useRef(null)

  useEffect(() => {
    const node = ref.current

    if (
      !node ||
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return undefined
    }

    const host = node.closest('.modalities__card, .service__figure')
    if (!host) {
      return undefined
    }

    const hoverQuery = window.matchMedia('(hover: hover)')
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    let frame = 0
    let pointerX = 0
    let pointerY = 0
    let active = false

    const clearVars = () => {
      node.style.removeProperty('--tilt-x')
      node.style.removeProperty('--tilt-y')
      node.style.removeProperty('--tilt-gx')
      node.style.removeProperty('--tilt-gy')
    }

    const cancelFrame = () => {
      if (frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }

    const reset = () => {
      cancelFrame()
      clearVars()
    }

    const apply = () => {
      frame = 0
      const rect = node.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) {
        return
      }

      const nx = clamp(((pointerX - rect.left) / rect.width) * 2 - 1, -1, 1)
      const ny = clamp(((pointerY - rect.top) / rect.height) * 2 - 1, -1, 1)

      node.style.setProperty('--tilt-x', `${(-ny * MAX_TILT_DEG).toFixed(2)}deg`)
      node.style.setProperty('--tilt-y', `${(nx * MAX_TILT_DEG).toFixed(2)}deg`)
      node.style.setProperty('--tilt-gx', `${(-nx * MAX_SHIFT_PX).toFixed(2)}px`)
      node.style.setProperty('--tilt-gy', `${(-ny * MAX_SHIFT_PX).toFixed(2)}px`)
    }

    const handlePointerMove = (event) => {
      if (event.pointerType === 'touch') {
        return
      }
      pointerX = event.clientX
      pointerY = event.clientY
      if (!frame) {
        frame = requestAnimationFrame(apply)
      }
    }

    const handlePointerLeave = () => reset()
    const handlePointerCancel = () => reset()
    const handleWindowBlur = () => reset()

    const attach = () => {
      if (active) {
        return
      }
      active = true
      host.addEventListener('pointermove', handlePointerMove, { passive: true })
      host.addEventListener('pointerleave', handlePointerLeave)
      host.addEventListener('pointercancel', handlePointerCancel)
      window.addEventListener('blur', handleWindowBlur)
    }

    const detach = () => {
      if (!active) {
        return
      }
      active = false
      host.removeEventListener('pointermove', handlePointerMove)
      host.removeEventListener('pointerleave', handlePointerLeave)
      host.removeEventListener('pointercancel', handlePointerCancel)
      window.removeEventListener('blur', handleWindowBlur)
    }

    const sync = () => {
      if (hoverQuery.matches && !reducedQuery.matches) {
        attach()
      } else {
        detach()
        reset()
      }
    }

    sync()

    if (typeof hoverQuery.addEventListener === 'function') {
      hoverQuery.addEventListener('change', sync)
      reducedQuery.addEventListener('change', sync)
    } else {
      hoverQuery.addListener?.(sync)
      reducedQuery.addListener?.(sync)
    }

    return () => {
      detach()
      reset()
      if (typeof hoverQuery.removeEventListener === 'function') {
        hoverQuery.removeEventListener('change', sync)
        reducedQuery.removeEventListener('change', sync)
      } else {
        hoverQuery.removeListener?.(sync)
        reducedQuery.removeListener?.(sync)
      }
    }
  }, [])

  return (
    <div ref={ref} className={`tilt-media ${className}`.trim()} {...rest}>
      {children}
    </div>
  )
}

export default TiltMedia
