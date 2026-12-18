/**
 * Convierte las imágenes originales de source-assets/imagenes a WebP dentro de
 * public/imagenes, que es lo único que se despliega.
 *
 * Los originales (JPG/PNG de varias MB) viven fuera de public/ para no viajar en
 * cada deploy: el sitio solo sirve los .webp generados aquí.
 * Máximo 1600px de ancho para fotos generales, 1400px para logos.
 * Las tarifas ya no son imágenes: se renderizan como fichas HTML/CSS.
 */

import sharp from 'sharp'
import { readdir, stat, mkdir } from 'fs/promises'
import { join, extname, basename, dirname, relative, resolve } from 'path'
import { fileURLToPath } from 'url'
import { readFileSync } from 'fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = join(__dirname, '..')
const sourceDir = join(rootDir, 'source-assets', 'imagenes')
const outDir = join(rootDir, 'public', 'imagenes')

const QUALITY_PHOTO = 82
const QUALITY_UI = 88 // logos, iconos
const MAX_W_PHOTO = 1600
const MAX_W_UI = 1400

const isUiImage = (filePath) => /logo|equipo/i.test(filePath)

// source-assets/imagenes/tarifas conserva los carteles antiguos como archivo,
// pero ya no se publican: no se regeneran sus WebP.
const isArchivedTarifa = (filePath) => /(^|[\\/])tarifas[\\/]/i.test(filePath)

async function listImages(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await listImages(full)))
    } else if (/\.(jpe?g|png)$/i.test(entry.name)) {
      files.push(full)
    }
  }
  return files
}

let files = []
try {
  files = await listImages(sourceDir)
} catch {
  console.log(`No hay originales en ${sourceDir}. Nada que convertir.`)
  process.exit(0)
}

let converted = 0
let skipped = 0
let totalSavedBytes = 0

for (const file of files) {
  const ext = extname(file)
  const rel = relative(sourceDir, file)
  const webpPath = join(outDir, rel.slice(0, -ext.length) + '.webp')

  if (isArchivedTarifa(rel)) {
    skipped++
    continue
  }

  const ui = isUiImage(file)
  const quality = ui ? QUALITY_UI : QUALITY_PHOTO
  const maxWidth = ui ? MAX_W_UI : MAX_W_PHOTO

  try {
    const original = await stat(file)
    const meta = await sharp(file).metadata()
    const needsResize = meta.width > maxWidth

    const pipeline = sharp(file)
    if (needsResize) pipeline.resize({ width: maxWidth, withoutEnlargement: true })

    const webpBuffer = await pipeline.webp({ quality, effort: 4 }).toBuffer()

    const savedBytes = original.size - webpBuffer.length
    totalSavedBytes += savedBytes

    await mkdir(dirname(webpPath), { recursive: true })
    await sharp(webpBuffer).toFile(webpPath)

    const origKB = (original.size / 1024).toFixed(1)
    const newKB = (webpBuffer.length / 1024).toFixed(1)
    console.log(
      `✓ ${basename(file).padEnd(48)} ${origKB.padStart(8)} KB → ${newKB.padStart(7)} KB WebP  (${savedBytes > 0 ? '-' : '+'}${(Math.abs(savedBytes) / 1024).toFixed(0)} KB)`,
    )
    converted++
  } catch (err) {
    console.error(`✗ ${file}: ${err.message}`)
    skipped++
  }
}

const savedMB = (totalSavedBytes / 1024 / 1024).toFixed(1)
console.log(`\nConvertidas: ${converted} | Omitidas: ${skipped} | Ahorro total: ${savedMB} MB`)

// Aviso si el código referencia un JPG/PNG del que no existe su .webp.
const referenced = new Set()
const collectFromFile = (filePath) => {
  try {
    const content = readFileSync(filePath, 'utf-8')
    for (const match of content.matchAll(/\/imagenes\/[^"'\s)]+\.(?:jpe?g|png)/gi)) {
      referenced.add(match[0])
    }
  } catch {}
}

collectFromFile(resolve(rootDir, 'src/App.jsx'))
for (const page of ['HomePage', 'FisioterapiaPage', 'PilatesPage', 'PricingPage', 'TeamPage', 'ContactPage']) {
  collectFromFile(resolve(rootDir, 'src/pages', `${page}.jsx`))
}

const missingWebp = []
for (const ref of referenced) {
  const webp = join(outDir, ref.replace(/^\/imagenes\//, '').replace(/\.(?:jpe?g|png)$/i, '.webp'))
  try {
    await stat(webp)
  } catch {
    missingWebp.push(ref)
  }
}

if (missingWebp.length) {
  console.log(`\n⚠ Referenciados sin .webp: ${missingWebp.join(', ')}. Vuelve a correr el script para regenerarlos.`)
}
