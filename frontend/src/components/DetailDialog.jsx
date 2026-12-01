import { useEffect, useRef, useState } from 'react'
import { loadTechnology } from '../lib/api'
import DiscussionPanel from './DiscussionPanel'
import ScoreBreakdown from './ScoreBreakdown'
import WatchButton from './WatchButton'
import { METRIC_LABELS, categoryName, formatMetric, growthText } from '../lib/format'
import { techLink } from '../lib/route'

function Sticker({ children, color = 'bg-white' }) {
  return <span className={`border-[3px] border-ink px-3 py-0.5 font-bold shadow-brut-xs ${color}`}>{children}</span>
}

export default function DetailDialog({ slug, onClose }) {
  const ref = useRef(null)
  const pushed = useRef(false)
  const skipBack = useRef(false)
  const closeRef = useRef(onClose)
  useEffect(() => { closeRef.current = onClose }, [onClose])

  const [tech, setTech] = useState(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const open = Boolean(slug)

  useEffect(() => {
    if (!slug) return
    let cancelled = false
    setTech(null)
    setFailed(false)
    loadTechnology(slug)
      .then((t) => !cancelled && setTech(t))
      .catch(() => !cancelled && setFailed(true))
    return () => { cancelled = true }
  }, [slug, attempt])

  useEffect(() => {
    const dlg = ref.current
    if (!dlg) return
    if (!open) {
      if (dlg.open) dlg.close()
      return
    }

    if (!dlg.open) dlg.showModal()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    skipBack.current = false

    if (!pushed.current) {
      history.pushState({ ...(history.state || {}), diDialog: true }, '', window.location.href)
      pushed.current = true
    }

    const onPop = () => {
      skipBack.current = true
      pushed.current = false
      if (dlg.open) dlg.close()
      else closeRef.current()
    }
    window.addEventListener('popstate', onPop)

    return () => {
      window.removeEventListener('popstate', onPop)
      document.body.style.overflow = prevOverflow
      if (pushed.current && !skipBack.current) {
        pushed.current = false
        history.back()
      }
      pushed.current = false
    }
  }, [open])

  const shut = () => { if (ref.current?.open) ref.current.close(); else closeRef.current() }
  const leave = () => { skipBack.current = true; shut() }

  const growth = tech && growthText(tech.growth_30d)
  const metrics = tech
    ? Object.entries(METRIC_LABELS).filter(([key]) => tech.latest_metrics[key] != null)
    : []

  return (
    <dialog
      ref={ref}
      aria-labelledby="dlg-title"
      onClose={() => closeRef.current()}
      onClick={(e) => { if (e.target === ref.current) shut() }}
      className="di-dlg m-auto flex max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-xl flex-col overflow-hidden border-[3px] border-ink bg-white p-0 shadow-[10px_10px_0_#000]"
    >
      <header className="flex flex-none items-start justify-between gap-3 border-b-[3px] border-ink bg-sun px-5 py-3">
        <div className="min-w-0">
          <span className="block text-[0.68rem] font-bold uppercase tracking-[0.16em]">Technology detail</span>
          <h2 id="dlg-title" className="truncate font-display text-2xl leading-tight">
            {tech?.name ?? (failed ? 'Unavailable' : 'Loading…')}
          </h2>
        </div>
        <button
          type="button"
          onClick={shut}
          aria-label="Close detail"
          className="press grid h-11 w-11 flex-none cursor-pointer place-items-center border-[3px] border-ink bg-white text-xl font-bold leading-none shadow-brut-xs hover:bg-hot hover:text-white"
        >
          ✕
        </button>
      </header>

      <div className="di-dlg-body min-h-0 flex-1 overflow-y-auto px-5 py-4">
        {failed && (
          <div className="border-[3px] border-ink bg-hot p-4 text-white">
            <p className="font-bold">Could not load this technology. Check that the API is running.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setAttempt((n) => n + 1)}
                className="press cursor-pointer border-[3px] border-ink bg-white px-4 py-1.5 font-bold text-ink shadow-brut-xs"
              >
                Try again
              </button>
              <a
                href={techLink(slug)}
                onClick={leave}
                className="press border-[3px] border-ink bg-sun px-4 py-1.5 font-bold text-ink shadow-brut-xs"
              >
                Open the full page
              </a>
            </div>
          </div>
        )}

        {!failed && !tech && (
          <div className="flex flex-col gap-3" aria-hidden="true">
            <div className="h-12 w-2/5 animate-pulse border-[3px] border-ink bg-lilac" />
            <div className="h-6 w-3/4 animate-pulse border-[3px] border-ink bg-lilac" />
            <div className="h-6 w-full animate-pulse border-[3px] border-ink bg-lilac" />
            <div className="h-6 w-5/6 animate-pulse border-[3px] border-ink bg-lilac" />
            <div className="h-24 w-full animate-pulse border-[3px] border-ink bg-lilac" />
          </div>
        )}

        {tech && (
          <>
            <div className="flex flex-wrap items-end gap-4">
              <p className="font-display text-5xl leading-none">
                {Math.round(tech.devintel_score ?? 0)}
                <span className="ml-1 font-sans text-base font-bold">/ 100</span>
              </p>
              <div className="flex flex-wrap gap-2">
                <Sticker>{categoryName(tech.category)}</Sticker>
                {tech.is_emerging && <Sticker color="bg-hot">Taking off</Sticker>}
                <Sticker color={growth ? 'bg-mint' : 'bg-white'}>
                  {growth ? `${growth} in 30 days` : 'Growth needs 7 days of data'}
                </Sticker>
              </div>
            </div>

            {tech.description && <p className="mt-4 leading-relaxed">{tech.description}</p>}

            {metrics.length > 0 && (
              <dl className="mt-5 grid gap-2">
                {metrics.map(([key, label]) => (
                  <div key={key} className="flex justify-between gap-4 border-b-2 border-ink pb-1.5">
                    <dt>{label}</dt>
                    <dd className="font-bold">{formatMetric(key, tech.latest_metrics[key])}</dd>
                  </div>
                ))}
              </dl>
            )}

            <ScoreBreakdown slug={tech.slug} />

            {tech.aliases.length > 0 && (
              <p className="mt-4 text-sm">Also known as: {tech.aliases.join(', ')}</p>
            )}

            <div className="mt-6 border-t-[3px] border-ink pt-4">
              <h3 className="mb-3 font-display text-2xl">Discussion</h3>
              <DiscussionPanel kind="technology" refKey={tech.slug} />
            </div>
          </>
        )}
      </div>

      <footer className="flex flex-none flex-wrap items-center gap-2 border-t-[3px] border-ink bg-white px-5 py-3">
        <a
          href={techLink(slug ?? '')}
          onClick={leave}
          className="press border-[3px] border-ink bg-sun px-4 py-1.5 font-bold shadow-brut-sm"
        >
          Open full page →
        </a>
        {tech && <WatchButton slug={tech.slug} />}
        <button
          type="button"
          onClick={shut}
          className="press ml-auto cursor-pointer border-[3px] border-ink bg-white px-4 py-1.5 font-bold shadow-brut-sm hover:bg-lilac"
        >
          Close
        </button>
      </footer>
    </dialog>
  )
}