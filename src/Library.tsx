import { useRef, useState } from 'react'
import { LayoutGrid, X } from 'lucide-react'
import type { Template } from './content'

export function Library({ select }: { select: (item: Template) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [items, setItems] = useState<Template[]>([])
  const [query, setQuery] = useState('')
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)
  async function browse() {
    dialog.current?.showModal()
    if (items.length || loading) return
    setError(false)
    setLoading(true)
    try {
      const response = await fetch('https://api.imgflip.com/get_memes', {
        signal: AbortSignal.timeout(10000),
      })
      if (!response.ok) throw Error()
      const result = await response.json()
      const list = result.data.memes.filter(
        (item: Template) =>
          typeof item?.name === 'string' && /^https:\/\/i\.imgflip\.com\//.test(item.url),
      )
      if (!list.length) throw Error()
      setItems(list)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }
  const results = items.filter((t) => t.name.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <>
      <button className="more" onClick={browse} aria-haspopup="dialog">
        <LayoutGrid size={21} />
        More
      </button>
      <dialog ref={dialog} aria-labelledby="library-title">
        <div className="row">
          <h2 id="library-title">Imgflip templates</h2>
          <button className="plain" aria-label="Close" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        {error ? (
          <>
            <p role="alert">Couldn’t reach Imgflip. Your local templates are still available.</p>
            <button onClick={browse}>Try again</button>
          </>
        ) : loading ? (
          <p role="status">Loading templates…</p>
        ) : (
          <>
            <input
              type="search"
              aria-label="Search templates"
              placeholder="Search by name"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {!results.length && <p role="status">No matches. Try a different name.</p>}
            <div className="library">
              {results.map((item) => (
                <button
                  key={item.url}
                  onClick={() => {
                    select(item)
                    dialog.current?.close()
                  }}
                >
                  <img
                    src={item.url}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.hidden = true
                    }}
                  />
                  {item.name}
                </button>
              ))}
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
