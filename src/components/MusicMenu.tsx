import { useEffect, useRef, useState, type MouseEvent } from 'react'
import './music-menu.css'

type Props = {
  items: readonly (readonly [string, string])[]
  active: string
  close: () => void
}

function Strings({ index }: { index: number }) {
  return (
    <span className="strings" aria-hidden="true">
      {Array.from({ length: 13 }, (_, i) => {
        const height = 4 + (1 - Math.abs(i - 6) / 7) * (9 + 18 * Math.sin(i * .8 + index) ** 2)
        return <i key={i} style={{ height, animationDelay: (i * 10) + 'ms' }} />
      })}
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M10 3v12.1a5 5 0 0 0-3.6-.2C3.8 15.6 2 17.7 2.6 20s3 2.9 5.5 2.1c2.2-.7 3.9-2.4 3.9-4.4V8c3 1.2 6 2.6 5 7 4-5 1-8-2-10-1.7-1-2.7-2-3-4h-2Z"/>
      </svg>
    </span>
  )
}

export function MusicMenu({ items, active, close }: Props) {
  const [playing, setPlaying] = useState<number | null>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function choose(event: MouseEvent<HTMLAnchorElement>, index: number, href: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    window.clearTimeout(timer.current)
    setPlaying(index)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    timer.current = window.setTimeout(() => {
      close()
      requestAnimationFrame(() => {
        const section = document.getElementById(href.slice(1))
        if (!section) return
        if (location.hash !== href) history.pushState(null, '', href)
        section.tabIndex = -1
        section.focus({ preventScroll: true })
        section.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })
      })
    }, reduced ? 0 : 310)
  }

  return (
    <div className="music-panel">
      <nav id="music-menu" aria-label="Navegación móvil">
        {items.map(([label, href], index) => (
          <a key={href} href={href} aria-current={playing === null && active === href ? 'location' : undefined}
            className={playing === index ? 'is-struck' : ''}
            onClick={e => choose(e, index, href)}>
            <span>{label}</span><Strings index={index} />
          </a>
        ))}
        <a href="#contacto" className={'booking' + (playing === items.length ? ' is-struck' : '')}
          onClick={e => choose(e, items.length, '#contacto')}>
          <span>Contrataciones</span><Strings index={items.length} />
        </a>
      </nav>
    </div>
  )
}
