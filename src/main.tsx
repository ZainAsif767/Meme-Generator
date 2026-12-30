import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowDownUp,
  Check,
  ChevronDown,
  Download,
  ImageUp,
  Plus,
  RotateCcw,
  Shuffle,
  X,
} from 'lucide-react'
import {
  captionFields,
  colors,
  fonts,
  initialCaptions,
  initialStyle,
  templates,
  type Template,
} from './content'
import { printMeme } from './print'
import { Library } from './Library'

function Editor() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const request = useRef(0)
  const [current, setCurrent] = useState<{ item: Template; photo: HTMLImageElement }>()
  const [pending, setPending] = useState(true)
  const [error, setError] = useState('')
  const [captions, setCaptions] = useState(initialCaptions)
  const [style, setStyle] = useState(initialStyle)
  const custom = !colors.some(([, hex]) => style.color === hex)

  async function select(item: Template) {
    const id = ++request.current
    setPending(true)
    setError('')
    try {
      const photo = new Image()
      photo.crossOrigin = 'anonymous'
      photo.referrerPolicy = 'no-referrer'
      photo.src = item.url
      await Promise.all([
        photo.decode(),
        Promise.allSettled([
          document.fonts.load('64px Anton'),
          document.fonts.load('950 64px "DM Sans Variable"'),
        ]),
      ])
      if (id !== request.current) return
      setCurrent({ item, photo })
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        canvas.current?.animate(
          [
            { transform: 'translateY(-14px) rotate(-1deg)', opacity: 0.5 },
            { transform: 'translateY(3px)', opacity: 1, offset: 0.72 },
            { transform: 'translateY(0)' },
          ],
          { duration: 240, easing: 'ease-out' },
        )
      }
    } catch {
      if (id === request.current)
        setError('Couldn’t open that image. Try another template or upload a JPG, PNG or WebP.')
    } finally {
      if (item.url.startsWith('blob:')) URL.revokeObjectURL(item.url)
      if (id === request.current) setPending(false)
    }
  }

  useEffect(() => {
    void select(templates[0])
  }, [])
  useEffect(() => {
    if (current && canvas.current) {
      try {
        printMeme(canvas.current, current.photo, captions, style)
      } catch {
        setError('Can’t draw this image. Please choose a different photo.')
      }
    }
  }, [current, captions, style])

  function upload(image?: File) {
    if (!image) return
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(image.type) ||
      image.size > 20 * 1024 * 1024
    ) {
      setError('Choose a JPG, PNG or WebP up to 20 MB.')
      return
    }
    void select({ name: image.name, url: URL.createObjectURL(image) })
  }

  function download() {
    const failed = () => setError('Couldn’t save this image. Try another template.')
    try {
      canvas.current?.toBlob((blob) => {
        if (!blob) return failed()
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = 'punchline.png'
        link.click()
        setTimeout(() => URL.revokeObjectURL(link.href), 60000)
      }, 'image/png')
    } catch {
      failed()
    }
  }
  function shuffle() {
    const others = templates.filter((t) => t !== current?.item)
    void select(others[Math.floor(Math.random() * others.length)])
  }

  return (
    <>
      <a href="#editor" className="skip">
        Skip to editor
      </a>
      <header>
        <div className="mast">
          <h1>
            <svg viewBox="0 0 28 34" fill="currentColor" aria-hidden="true">
              <path d="M3 5h24l-2 4H10zM0 16h24v4H5zm6 13 20-3 2 4H11z" />
            </svg>
            <img width="56" height="56" src="/face.svg" alt="" />
            <span>Punchline</span>
            <span className="sr"> Meme Generator</span>
          </h1>
          <input
            type="file"
            accept="image/jpeg,image/webp,image/png"
            hidden
            ref={file}
            onChange={(e) => {
              upload(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          <button
            className="upload"
            onClick={() => file.current?.click()}
            aria-label="Upload image"
          >
            <ImageUp />
            <span>
              Upload<span> image</span>
            </span>
          </button>
          <button className="download" disabled={!current || pending} onClick={download}>
            <Download />
            Download<span>PNG</span>
          </button>
        </div>
      </header>
      <main id="editor" tabIndex={-1}>
        <section className="output" aria-label="Meme preview and templates">
          <div
            className="paper"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              upload(e.dataTransfer.files[0])
            }}
          >
            <canvas
              width="1200"
              height="1000"
              ref={canvas}
              role="img"
              aria-label={[current?.item.name, ...captions].join('. ')}
            />
            {pending && <span role="status">Loading image…</span>}
          </div>
          <div className="row">
            <h2>Templates</h2>
            <button className="shuffle" onClick={shuffle}>
              <Shuffle />
              Shuffle
            </button>
          </div>
          <div className="strip">
            <div className="thumbnails">
              {templates.map((item) => (
                <button
                  className="thumb"
                  key={item.url}
                  onClick={() => select(item)}
                  aria-pressed={item === current?.item}
                >
                  <img src={item.url} alt={item.name} />
                  {item === current?.item && <Check />}
                </button>
              ))}
            </div>
            <Library select={select} />
          </div>
        </section>
        <div className="panel">
          <section aria-labelledby="captions">
            <div className="row">
              <h2 id="captions">Captions</h2>
              <button className="plain" onClick={() => setCaptions([captions[1], captions[0]])}>
                <ArrowDownUp />
                Swap
              </button>
            </div>
            {captionFields.map(({ label, placeholder }, i) => {
              const setText = (value: string) =>
                setCaptions(captions.map((text, j) => (i === j ? value : text)))
              return (
                <div key={label}>
                  <label htmlFor={'caption' + i}>{label}</label>
                  <div className="field">
                    <label className="caption" data-text={captions[i]}>
                      <textarea
                        id={'caption' + i}
                        rows={1}
                        maxLength={160}
                        value={captions[i]}
                        placeholder={placeholder}
                        onChange={(e) => setText(e.target.value)}
                      />
                    </label>
                    {captions[i] && (
                      <button
                        className="plain"
                        aria-label={'Clear ' + label.toLowerCase()}
                        onClick={() => {
                          setText('')
                          document.getElementById('caption' + i)?.focus()
                        }}
                      >
                        <X />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </section>
          <section aria-labelledby="style">
            <div className="row">
              <h2 id="style">Text style</h2>
              <button className="plain" onClick={() => setStyle(initialStyle)}>
                <RotateCcw />
                Reset
              </button>
            </div>
            <div>
              <label htmlFor="font">Font</label>
              <div className="field">
                <select
                  id="font"
                  value={style.font}
                  onChange={(e) =>
                    setStyle({ ...style, font: e.target.value as keyof typeof fonts })
                  }
                >
                  {Object.keys(fonts).map((font) => (
                    <option key={font}>{font}</option>
                  ))}
                </select>
                <ChevronDown />
              </div>
            </div>
            <div className="size">
              <label htmlFor="size">Size</label>
              <input
                type="range"
                min="24"
                max="112"
                value={style.size}
                id="size"
                onChange={(e) => setStyle({ ...style, size: +e.target.value })}
              />
              <output htmlFor="size">{style.size}</output>
            </div>
            <div>
              <span className="label" id="color">
                Text color
              </span>
              <div role="group" aria-labelledby="color" className="row colors">
                {colors.map(([name, hex]) => (
                  <button
                    key={hex}
                    aria-label={name}
                    aria-pressed={style.color === hex}
                    onClick={() => setStyle({ ...style, color: hex })}
                  >
                    <span
                      style={{
                        backgroundColor: hex,
                        color: name === 'Black' ? 'white' : undefined,
                      }}
                    >
                      {style.color === hex && <Check />}
                    </span>
                  </button>
                ))}
                <label className={custom ? 'custom selected' : 'custom'} title="Custom color">
                  <span style={{ backgroundColor: custom ? style.color : undefined }}>
                    <Plus />
                  </span>
                  <input
                    aria-label="Custom color"
                    type="color"
                    value={style.color}
                    onChange={(e) => setStyle({ ...style, color: e.target.value })}
                  />
                </label>
              </div>
            </div>
            <label className="row outline">
              Text outline
              <input
                type="checkbox"
                role="switch"
                checked={style.outline}
                onChange={(e) => setStyle({ ...style, outline: e.target.checked })}
              />
              <span />
            </label>
          </section>
        </div>
      </main>
      {error && (
        <div role="alert">
          {error}
          <button className="plain" aria-label="Dismiss" onClick={() => setError('')}>
            <X />
          </button>
        </div>
      )}
    </>
  )
}

if (!['/', '/index.html'].includes(location.pathname)) location.replace('/404.html')
else createRoot(document.getElementById('root')!).render(<Editor />)
