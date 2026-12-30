// Keep full aspect ratio, including multi-panel templates.
export function outputSize(width: number, height: number) {
  const scale = Math.min(2048 / Math.max(width, height), Math.max(1, 1200 / width))
  return [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))]
}

const segments = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

export function wrap(text: string, maxWidth: number, measure: (text: string) => number) {
  if (!text.trim()) return []
  return text
    .trim()
    .split(/\r\n?|\n/)
    .flatMap((line) => (line.trim() ? wrapLine(line, maxWidth, measure) : ['']))
}

function wrapLine(text: string, maxWidth: number, measure: (text: string) => number) {
  const lines: string[] = []
  let line = ''
  for (const word of text.trim().split(/\s+/u)) {
    const next = line ? line + ' ' + word : word
    if (measure(next) <= maxWidth) {
      line = next
      continue
    }
    if (line) lines.push(line)
    line = ''
    for (const { segment } of segments.segment(word)) {
      if (line && measure(line + segment) > maxWidth) {
        lines.push(line)
        line = ''
      }
      line += segment
    }
  }
  if (line) lines.push(line)
  return lines
}
