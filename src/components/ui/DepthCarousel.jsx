import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import './DepthCarousel.css'

const DEFAULT_ITEMS = [
  { image: 'https://picsum.photos/seed/depth1/800/1000', alt: 'Slide 1' },
  { image: 'https://picsum.photos/seed/depth2/800/1000', alt: 'Slide 2' },
  { image: 'https://picsum.photos/seed/depth3/800/1000', alt: 'Slide 3' },
  { image: 'https://picsum.photos/seed/depth4/800/1000', alt: 'Slide 4' },
  { image: 'https://picsum.photos/seed/depth5/800/1000', alt: 'Slide 5' },
  { image: 'https://picsum.photos/seed/depth6/800/1000', alt: 'Slide 6' },
]

const clamp = (v, min, max) => Math.min(Math.max(v, min), max)
const normalizeItem = (it) => (typeof it === 'string' ? { image: it, alt: '' } : it)

const DepthCarousel = ({
  items = DEFAULT_ITEMS,
  cardWidth = 300,
  cardHeight = 380,
  radius = 20,
  tint = '#05060a',
  depth = 220,
  spread = 90,
  tilt = 22,
  tiltDirection = 'right',
  perspective = 1400,
  visibleCards = 4,
  falloff = 0.2,
  blur = 6,
  duration = 700,
  ease = 'power3.out',
  autoplay = false,
  autoplayDelay = 3200,
  loop = true,
  showControls = true,
  showIndicators = true,
  onChange,
  onOpen,
  viewTransitionName = '',
  transitionIndex = null,
  hideTransitionName = false,
  className = '',
}) => {
  const data = useMemo(() => (Array.isArray(items) ? items : []).map(normalizeItem), [items])
  const count = data.length

  const rootRef = useRef(null)
  const stageRef = useRef(null)
  const cardRefs = useRef([])
  const overlayRefs = useRef([])

  const posRef = useRef(0)
  const focusRef = useRef(0)
  const tweenRef = useRef(null)
  const scaleRef = useRef(1)
  const cfgRef = useRef({})
  const onChangeRef = useRef(onChange)
  const onOpenRef = useRef(onOpen)

  const dragRef = useRef(null)
  const suppressClickRef = useRef(false)
  const autoTimerRef = useRef(null)
  const reducedRef = useRef(false)

  const [active, setActive] = useState(0)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    onChangeRef.current = onChange
    onOpenRef.current = onOpen
    cfgRef.current = {
      count,
      depth,
      spread,
      tilt,
      tiltDirection,
      visibleCards,
      falloff,
      blur,
      duration,
      ease,
      loop,
      cardWidth,
      autoplayDelay,
    }
  })

  const layout = useCallback((pos) => {
    const cfg = cfgRef.current
    const n = cfg.count
    if (!n) return
    const dir = cfg.tiltDirection === 'left' ? -1 : 1
    const sc = scaleRef.current

    for (let i = 0; i < n; i++) {
      const el = cardRefs.current[i]
      if (!el) continue

      let d = i - pos
      if (cfg.loop && n > 1) {
        d = ((d % n) + n) % n
        if (d > n / 2) d -= n
      }

      const back = Math.max(0, d)
      const az = Math.abs(d)
      const shown = az <= cfg.visibleCards + 0.5

      const tz = -cfg.depth * d
      const tx = dir * cfg.spread * d
      const ry = dir * cfg.tilt * clamp(d, 0, 1)

      let opacity = d < 0 ? Math.max(0, 1 + d) : 1
      if (!shown) opacity = 0

      const brightness = Math.max(0.15, 1 - back * cfg.falloff)
      const blurPx = cfg.blur > 0 ? Math.min(cfg.blur, (back / Math.max(1, cfg.visibleCards)) * cfg.blur) : 0
      const zi = Math.round(2000 - d * 20)

      el.style.transform = `translate(-50%, -50%) scale(${sc}) translateX(${tx.toFixed(2)}px) translateZ(${tz.toFixed(2)}px) rotateY(${ry.toFixed(3)}deg)`
      el.style.opacity = opacity.toFixed(3)
      el.style.filter = `brightness(${brightness.toFixed(3)}) blur(${blurPx.toFixed(2)}px)`
      el.style.zIndex = String(zi)
      el.style.pointerEvents = shown && opacity > 0.05 ? 'auto' : 'none'

      const ov = overlayRefs.current[i]
      if (ov) ov.style.opacity = clamp(back * cfg.falloff * 1.25, 0, 0.86).toFixed(3)
    }
  }, [])

  const notify = useCallback(
    (idx) => {
      setActive(idx)
      onChangeRef.current?.(idx, data[idx])
    },
    [data],
  )

  const tweenTo = useCallback(
    (target, animate) => {
      tweenRef.current?.kill()
      const cfg = cfgRef.current
      const proxy = { p: posRef.current }
      const dur = animate && !reducedRef.current ? cfg.duration / 1000 : 0
      tweenRef.current = gsap.to(proxy, {
        p: target,
        duration: dur,
        ease: cfg.ease,
        onUpdate: () => {
          posRef.current = proxy.p
          layout(proxy.p)
        },
        onComplete: () => {
          const n = cfg.count
          if (n > 0) posRef.current = ((posRef.current % n) + n) % n
          layout(posRef.current)
        },
      })
    },
    [layout],
  )

  const setFocus = useCallback(
    (rawIndex, animate = true) => {
      const cfg = cfgRef.current
      const n = cfg.count
      if (!n) return
      const idx = cfg.loop ? ((rawIndex % n) + n) % n : clamp(rawIndex, 0, n - 1)
      let delta = idx - posRef.current
      if (cfg.loop && n > 1) {
        delta = ((delta % n) + n) % n
        if (delta > n / 2) delta -= n
      }
      tweenTo(posRef.current + delta, animate)
      if (idx !== focusRef.current) {
        focusRef.current = idx
        notify(idx)
      }
    },
    [tweenTo, notify],
  )

  const navigateBy = useCallback((step) => setFocus(focusRef.current + step, true), [setFocus])

  const announce = useCallback(
    (idx) => {
      const item = data[idx]
      const label = item?.caption || item?.alt || ''
      setAnnouncement(`Imagen ${idx + 1} de ${count}${label ? `: ${label}` : ''}`)
    },
    [count, data],
  )

  // Solo las acciones del usuario anuncian: el autoplay no debe interrumpir
  // al lector de pantalla cada pocos segundos.
  const navigateUser = useCallback(
    (step) => {
      const n = cfgRef.current.count
      if (!n) return
      let idx = focusRef.current + step
      if (cfgRef.current.loop && n > 1) {
        idx = ((idx % n) + n) % n
      } else {
        idx = clamp(idx, 0, n - 1)
      }
      setFocus(focusRef.current + step, true)
      announce(idx)
    },
    [announce, setFocus],
  )


  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const ro = new ResizeObserver((entries) => {
      const w = entries[0].contentRect.width
      const cfg = cfgRef.current
      const needed = cfg.cardWidth + Math.abs(cfg.spread) * 2 + 120
      scaleRef.current = clamp(w / needed, 0.4, 1)
      layout(posRef.current)
    })
    ro.observe(root)
    return () => ro.disconnect()
  }, [layout])

  const onPointerDown = useCallback((e) => {
    suppressClickRef.current = false
    const cfg = cfgRef.current
    if (cfg.count < 2) return
    tweenRef.current?.kill()
    dragRef.current = {
      x: e.clientX,
      startPos: posRef.current,
      lastX: e.clientX,
      lastT: performance.now(),
      v: 0,
      moved: false,
      id: e.pointerId,
    }
  }, [])

  const onPointerMove = useCallback(
    (e) => {
      const drag = dragRef.current
      if (!drag) return
      const cfg = cfgRef.current
      const stepPx = Math.max(cfg.cardWidth * 0.55 * scaleRef.current, 40)
      const dx = e.clientX - drag.x
      if (!drag.moved && Math.abs(dx) > 4) {
        drag.moved = true
        suppressClickRef.current = true
        rootRef.current?.setPointerCapture(drag.id)
      }
      if (!drag.moved) return
      const now = performance.now()
      const dt = Math.max(now - drag.lastT, 1)
      drag.v = (e.clientX - drag.lastX) / dt
      drag.lastX = e.clientX
      drag.lastT = now
      posRef.current = drag.startPos - dx / stepPx
      layout(posRef.current)
    },
    [layout],
  )

  const onPointerEnd = useCallback(() => {
    const drag = dragRef.current
    if (!drag) return
    dragRef.current = null
    if (!drag.moved) return
    const cfg = cfgRef.current
    const stepPx = Math.max(cfg.cardWidth * 0.55 * scaleRef.current, 40)
    const projected = posRef.current - (drag.v * 180) / stepPx
    const target = Math.round(projected)
    setFocus(target, true)
    announce(cfg.loop ? ((target % cfg.count) + cfg.count) % cfg.count : clamp(target, 0, cfg.count - 1))
  }, [announce, setFocus])

  const onKeyDown = useCallback(
    (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        navigateUser(-1)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        navigateUser(1)
      }
    },
    [navigateUser],
  )

  const onCardClick = useCallback(
    (index) => {
      if (dragRef.current?.moved || suppressClickRef.current) {
        suppressClickRef.current = false
        return
      }
      setFocus(index, true)
      announce(index)
      onOpenRef.current?.(index)
    },
    [announce, setFocus],
  )

  useEffect(() => {
    reducedRef.current =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!autoplay || reducedRef.current || count < 2) return
    const root = rootRef.current
    let hovered = false
    let focused = false
    const stop = () => {
      if (autoTimerRef.current) clearInterval(autoTimerRef.current)
      autoTimerRef.current = null
    }
    const start = () => {
      stop()
      autoTimerRef.current = window.setInterval(() => {
        if (!hovered && !focused) navigateBy(1)
      }, Math.max(cfgRef.current.autoplayDelay, 600))
    }
    const onEnter = () => {
      hovered = true
    }
    const onLeave = () => {
      hovered = false
    }
    const onFocusIn = () => {
      focused = true
    }
    const onFocusOut = () => {
      focused = false
    }
    root?.addEventListener('mouseenter', onEnter)
    root?.addEventListener('mouseleave', onLeave)
    root?.addEventListener('focusin', onFocusIn)
    root?.addEventListener('focusout', onFocusOut)
    start()
    return () => {
      stop()
      root?.removeEventListener('mouseenter', onEnter)
      root?.removeEventListener('mouseleave', onLeave)
      root?.removeEventListener('focusin', onFocusIn)
      root?.removeEventListener('focusout', onFocusOut)
    }
  }, [autoplay, autoplayDelay, count, navigateBy])

  useEffect(() => {
    layout(posRef.current)
  }, [layout, depth, spread, tilt, tiltDirection, visibleCards, falloff, blur, cardWidth, cardHeight, radius, count])

  useEffect(
    () => () => {
      tweenRef.current?.kill()
      if (autoTimerRef.current) clearInterval(autoTimerRef.current)
    },
    [],
  )

  const transitionNameIndex = transitionIndex ?? active

  return (
    <div
      ref={rootRef}
      className={`depth-carousel ${className}`.trim()}
      style={{ '--dc-perspective': `${perspective}px` }}
      role="group"
      aria-roledescription="carrusel"
      aria-label="Galería de imágenes"
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
    >
      <div className="depth-carousel__stage" ref={stageRef}>
        {data.map((item, i) => (
          <div
            key={i}
            className="depth-carousel__card"
            ref={(el) => (cardRefs.current[i] = el)}
            style={{ width: cardWidth, height: cardHeight, borderRadius: radius }}
            role="group"
            aria-roledescription="diapositiva"
            aria-label={`${i + 1} de ${count}${onOpen ? '. Ver imagen ampliada' : ''}`}
            onClick={() => onCardClick(i)}
          >
            <div className="depth-carousel__media">
              <img
                className="depth-carousel__img"
                src={item.image}
                alt={item.alt || ''}
                draggable={false}
                style={
                  viewTransitionName && !hideTransitionName && transitionNameIndex === i
                    ? { viewTransitionName }
                    : undefined
                }
              />
              <span
                className="depth-carousel__tint"
                ref={(el) => (overlayRefs.current[i] = el)}
                style={{ background: tint }}
              />
            </div>
            {item.caption ? <p className="depth-carousel__caption">{item.caption}</p> : null}
          </div>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      {showControls && count > 1 && (
        <>
          <button
            type="button"
            className="depth-carousel__arrow depth-carousel__arrow--prev"
            aria-label="Imagen anterior"
            onClick={() => navigateUser(-1)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                d="M15 5l-7 7 7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            className="depth-carousel__arrow depth-carousel__arrow--next"
            aria-label="Imagen siguiente"
            onClick={() => navigateUser(1)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                d="M9 5l7 7-7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </>
      )}

      {showIndicators && count > 1 && (
        <div className="depth-carousel__dots" role="group" aria-label="Seleccionar imagen">
          {data.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-current={active === i ? 'true' : undefined}
              aria-label={`Ir a la imagen ${i + 1}`}
              className={`depth-carousel__dot${active === i ? ' is-active' : ''}`}
              onClick={() => {
                setFocus(i, true)
                announce(i)
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default DepthCarousel
