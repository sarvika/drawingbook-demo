import { ButtonAnchor } from '@sarvika/drawingbook'
import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'

/** The library's source repository. */
export const REPO = 'sarvika/drawingbook'
export const REPO_URL = `https://github.com/${REPO}`
/** The repository of this site, where the examples' files are. */
export const DEMO_REPO_URL = 'https://github.com/sarvika/drawingbook-demo'

const CACHE_KEY = 'drawingbook-demo:stars'

/** The GitHub mark. */
function GitHubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  )
}

function cachedStars(): number | null {
  const v = sessionStorage.getItem(CACHE_KEY)
  return v === null ? null : Number(v)
}

/** The repository's star count from the GitHub API, kept for the session. Null while loading or when the API gives none. */
function useStars(): number | null {
  const [stars, setStars] = useState<number | null>(cachedStars)
  useEffect(() => {
    if (stars !== null) return
    const ctrl = new AbortController()
    fetch(`https://api.github.com/repos/${REPO}`, { signal: ctrl.signal, headers: { Accept: 'application/vnd.github+json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { stargazers_count?: unknown } | null) => {
        if (typeof data?.stargazers_count !== 'number') return
        sessionStorage.setItem(CACHE_KEY, String(data.stargazers_count))
        setStars(data.stargazers_count)
      })
      .catch(() => {})
    return () => ctrl.abort()
  }, [stars])
  return stars
}

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

/** A link to the repository with its star count. Without a count it shows the GitHub mark alone. */
export function GitHubLink() {
  const stars = useStars()
  const label = stars === null ? 'Drawing Book on GitHub' : `Drawing Book on GitHub, ${stars} ${stars === 1 ? 'star' : 'stars'}`
  return (
    <ButtonAnchor variant="ghost" href={REPO_URL} target="_blank" rel="noreferrer" aria-label={label} title={label}>
      <GitHubMark className="size-5" />
      {stars !== null && (
        <span className="flex items-center gap-1 tabular-nums" aria-hidden>
          <Star className="size-3.5" />
          {compact.format(stars)}
        </span>
      )}
    </ButtonAnchor>
  )
}
