import { useEffect, useRef } from 'react'
import { HERO_IMAGE_ALT, HERO_IMAGE_SRC } from '../../config/media'
import './HeroDepthImage.css'

const HERO_DEPTH_SRC = '/imagenes/fachada.depth.png'

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`

const FRAGMENT_SHADER = `
precision mediump float;

varying vec2 vUv;
uniform sampler2D uImage;
uniform sampler2D uDepth;
uniform float uCanvasAspect;
uniform float uImageAspect;
uniform vec2 uPointer;
uniform float uScroll;
uniform float uStrength;

vec2 coverUv(vec2 uv) {
  vec2 scale = vec2(1.0);
  if (uCanvasAspect > uImageAspect) {
    scale.y = uImageAspect / uCanvasAspect;
  } else {
    scale.x = uCanvasAspect / uImageAspect;
  }
  // Slight zoom so the depth shift never exposes the image edges.
  return (uv - 0.5) * scale / 1.08 + 0.5;
}

void main() {
  vec2 baseUv = coverUv(vUv);
  float depth = texture2D(uDepth, baseUv).r;
  vec2 shift = uPointer * uStrength * (depth - 0.5) * 2.0;
  shift.y += uScroll * uStrength * (depth - 0.5) * 2.0;
  vec2 uv = clamp(baseUv + shift, vec2(0.0), vec2(1.0));
  gl_FragColor = texture2D(uImage, uv);
}
`

function compileShader(gl, type, source) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function createProgram(gl) {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
  if (!vertex || !fragment) return null

  const program = gl.createProgram()
  if (!program) return null
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  return program
}

function createTexture(gl, unit, source, format) {
  const texture = gl.createTexture()
  if (!texture) return null
  gl.activeTexture(gl.TEXTURE0 + unit)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.texImage2D(gl.TEXTURE_2D, 0, format, format, gl.UNSIGNED_BYTE, source)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return texture
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`No se pudo cargar ${src}`))
    image.src = src
  })
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function HeroDepthImage({
  src = HERO_IMAGE_SRC,
  alt = HERO_IMAGE_ALT,
  width = 1600,
  height = 1379,
  depthSrc = HERO_DEPTH_SRC,
  className = '',
}) {
  const fallbackRef = useRef(null)

  useEffect(() => {
    const fallback = fallbackRef.current
    if (!fallback || typeof window === 'undefined' || typeof document === 'undefined') return

    const parent = fallback.parentNode
    if (!parent) return

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (motionQuery?.matches) return

    let disposed = false
    let canvas = null
    let gl = null
    let program = null
    let imageTexture = null
    let depthTexture = null
    let buffer = null
    let resizeObserver = null
    let frame = 0

    const pointerTarget = { x: 0, y: 0 }
    const pointerCurrent = { x: 0, y: 0 }
    let scrollTarget = 0
    let scrollCurrent = 0

    const uniforms = {}
    const attributes = {}

    const cleanup = () => {
      if (frame) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }
      resizeObserver?.disconnect()
      resizeObserver = null

      if (canvas) {
        canvas.removeEventListener('pointermove', onPointerMove)
        canvas.removeEventListener('pointerleave', onPointerLeave)
        canvas.removeEventListener('pointercancel', onPointerLeave)
      }
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', resize)
      motionQuery?.removeEventListener?.('change', onMotionChange)

      if (gl) {
        if (imageTexture) gl.deleteTexture(imageTexture)
        if (depthTexture) gl.deleteTexture(depthTexture)
        if (buffer) gl.deleteBuffer(buffer)
        if (program) gl.deleteProgram(program)
        gl.getExtension('WEBGL_lose_context')?.loseContext()
      }
      if (canvas) canvas.remove()
      canvas = null
      gl = null
      program = null
      imageTexture = null
      depthTexture = null
      buffer = null

      fallback.classList.remove('hero__depth-fallback--hidden')
      fallback.removeAttribute('aria-hidden')
    }

    const restoreFallback = () => {
      cleanup()
    }

    const onMotionChange = (event) => {
      if (event.matches) restoreFallback()
    }

    const render = () => {
      if (!gl || !program) return
      gl.useProgram(program)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, imageTexture)
      gl.uniform1i(uniforms.uImage, 0)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, depthTexture)
      gl.uniform1i(uniforms.uDepth, 1)
      gl.uniform2f(uniforms.uPointer, pointerCurrent.x, pointerCurrent.y)
      gl.uniform1f(uniforms.uScroll, scrollCurrent)
      gl.uniform1f(uniforms.uStrength, 0.04)
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.enableVertexAttribArray(attributes.aPosition)
      gl.vertexAttribPointer(attributes.aPosition, 2, gl.FLOAT, false, 0, 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const tick = () => {
      frame = 0
      if (disposed || !gl) return

      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.12
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.12
      scrollCurrent += (scrollTarget - scrollCurrent) * 0.1
      render()

      const settled =
        Math.abs(pointerTarget.x - pointerCurrent.x) < 0.001 &&
        Math.abs(pointerTarget.y - pointerCurrent.y) < 0.001 &&
        Math.abs(scrollTarget - scrollCurrent) < 0.001
      if (!settled) frame = window.requestAnimationFrame(tick)
    }

    const scheduleFrame = () => {
      if (!frame) frame = window.requestAnimationFrame(tick)
    }

    const onPointerMove = (event) => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      pointerTarget.x = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1)
      pointerTarget.y = clamp(-((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1)
      scheduleFrame()
    }

    const onPointerLeave = () => {
      pointerTarget.x = 0
      pointerTarget.y = 0
      scheduleFrame()
    }

    const onScroll = () => {
      const rect = parent.getBoundingClientRect()
      const center = rect.top + rect.height / 2
      scrollTarget = clamp((window.innerHeight / 2 - center) / window.innerHeight, -0.6, 0.6)
      scheduleFrame()
    }

    const resize = () => {
      if (!gl || !canvas) return
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const pixelWidth = Math.max(1, Math.round(rect.width * dpr))
      const pixelHeight = Math.max(1, Math.round(rect.height * dpr))
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth
        canvas.height = pixelHeight
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform1f(uniforms.uCanvasAspect, canvas.width / canvas.height)
      render()
    }

    const setup = async () => {
      try {
        const depthImage = await loadImage(depthSrc)
        if (disposed || motionQuery?.matches) return
        if (!fallback.complete || !fallback.naturalWidth) {
          await new Promise((resolve, reject) => {
            fallback.addEventListener('load', resolve, { once: true })
            fallback.addEventListener('error', reject, { once: true })
          })
        }
        if (disposed || motionQuery?.matches) return

        const nextCanvas = document.createElement('canvas')
        nextCanvas.className = 'hero__depth'
        nextCanvas.setAttribute('aria-hidden', 'true')

        const nextGl =
          nextCanvas.getContext('webgl', { alpha: false, antialias: false }) ||
          nextCanvas.getContext('experimental-webgl', { alpha: false, antialias: false })
        if (!nextGl) return

        const nextProgram = createProgram(nextGl)
        if (!nextProgram) {
          nextGl.getExtension('WEBGL_lose_context')?.loseContext()
          return
        }

        canvas = nextCanvas
        gl = nextGl
        program = nextProgram

        gl.useProgram(program)
        uniforms.uImage = gl.getUniformLocation(program, 'uImage')
        uniforms.uDepth = gl.getUniformLocation(program, 'uDepth')
        uniforms.uCanvasAspect = gl.getUniformLocation(program, 'uCanvasAspect')
        uniforms.uImageAspect = gl.getUniformLocation(program, 'uImageAspect')
        uniforms.uPointer = gl.getUniformLocation(program, 'uPointer')
        uniforms.uScroll = gl.getUniformLocation(program, 'uScroll')
        uniforms.uStrength = gl.getUniformLocation(program, 'uStrength')
        attributes.aPosition = gl.getAttribLocation(program, 'aPosition')

        const vertices = new Float32Array([-1, -1, 3, -1, -1, 3])
        buffer = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)

        imageTexture = createTexture(gl, 0, fallback, gl.RGBA)
        depthTexture = createTexture(gl, 1, depthImage, gl.LUMINANCE)
        if (!imageTexture || !depthTexture) {
          cleanup()
          return
        }

        gl.uniform1f(uniforms.uImageAspect, fallback.naturalWidth / fallback.naturalHeight)
        gl.uniform1f(uniforms.uStrength, 0.04)

        if (fallback.nextSibling) parent.insertBefore(nextCanvas, fallback.nextSibling)
        else parent.appendChild(nextCanvas)

        nextCanvas.addEventListener('pointermove', onPointerMove, { passive: true })
        nextCanvas.addEventListener('pointerleave', onPointerLeave, { passive: true })
        nextCanvas.addEventListener('pointercancel', onPointerLeave, { passive: true })
        window.addEventListener('scroll', onScroll, { passive: true })
        motionQuery?.addEventListener?.('change', onMotionChange)

        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(resize)
          resizeObserver.observe(nextCanvas)
        }
        window.addEventListener('resize', resize, { passive: true })

        onScroll()
        resize()
        render()

        nextCanvas.classList.add('hero__depth--ready')
        fallback.classList.add('hero__depth-fallback--hidden')
        fallback.setAttribute('aria-hidden', 'true')
      } catch {
        cleanup()
      }
    }

    setup()

    return () => {
      disposed = true
      cleanup()
    }
  }, [src, alt, width, height, depthSrc])

  return (
    <img
      ref={fallbackRef}
      className={['hero__depth-fallback', className].filter(Boolean).join(' ')}
      src={src}
      alt={alt}
      width={width}
      height={height}
      fetchPriority="high"
      decoding="async"
    />
  )
}

export default HeroDepthImage
