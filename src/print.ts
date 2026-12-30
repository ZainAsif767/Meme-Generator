import { fonts, type initialStyle } from './content'
import { outputSize, wrap } from './layout'

export function printMeme(
  canvas: HTMLCanvasElement,
  photo: HTMLImageElement,
  captions: string[],
  style: typeof initialStyle,
) {
  const [width, height] = outputSize(photo.naturalWidth, photo.naturalHeight)
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
  const ctx = canvas.getContext('2d')
  if (!ctx) throw Error('Canvas unavailable')
  ctx.clearRect(0, 0, width, height)
  ctx.drawImage(photo, 0, 0, width, height)
  ctx.textAlign = 'center'
  ctx.fillStyle = style.color
  ctx.strokeStyle = style.color === '#141118' ? 'white' : 'black'
  ctx.lineJoin = 'round'
  const pad = Math.min(width, height) * 0.042
  const limit = width - 2 * pad
  const measure = (s: string) => ctx.measureText(s).width
  captions.forEach((caption, index) => {
    const text = caption.trim().toUpperCase()
    if (!text) return
    let size = Math.min((width / 640) * style.size, height * 0.25)
    const setSize = () => {
      ctx.font = fonts[style.font].replace('SIZE', String(size))
    }
    setSize()
    // Preserve short punchlines on a single line. Wrap long captions,
    // shrinking until each block stays inside its own third of the picture.
    const longest = Math.max(...text.split(/\r\n?|\n/).map(measure))
    if (longest > limit && longest < limit * 1.55) {
      size *= (limit / longest) * 0.995
      setSize()
    }
    let lines = wrap(text, limit, measure)
    while (lines.length * size * 1.12 > height * 0.36 && size > 1) {
      size *= 0.9
      setSize()
      lines = wrap(text, limit, measure)
    }
    const metrics = lines.map((s) => ctx.measureText(s))
    const first = metrics[0].actualBoundingBoxAscent
    const last = metrics[lines.length - 1].actualBoundingBoxDescent
    const y = index === 0 ? pad + first : height - pad - last - (lines.length - 1) * size * 1.12
    ctx.lineWidth = size * 0.115
    lines.forEach((line, i) => {
      const baseline = y + i * size * 1.12
      if (style.outline) ctx.strokeText(line, width / 2, baseline, limit)
      ctx.fillText(line, width / 2, baseline, limit)
    })
  })
}
