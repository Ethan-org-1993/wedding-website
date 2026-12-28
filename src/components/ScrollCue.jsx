import React, { useEffect, useState } from 'react'

const DELAY = 5000

// If a guest hasn't scrolled after a few seconds, the car pulls up to show the
// way. It drives off as soon as they do.
export default function ScrollCue() {
  const [state, setState] = useState('waiting')

  useEffect(() => {
    const timer = setTimeout(() => setState('parked'), DELAY)
    const onScroll = () => {
      if (window.scrollY < 40) return
      clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
      setState('gone')
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const scrollDown = () => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('details')?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' })
  }

  return (
    <button type="button" className={`cue is-${state}`} onClick={scrollDown}>
      <span className="cue__sign">
        Scroll down
        <svg viewBox="0 0 16 20" width="13" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 2v15M2.5 11.5 8 17l5.5-5.5" />
        </svg>
      </span>
      <img src="/images/watercolour/car.webp" alt="" width="388" height="320" />
    </button>
  )
}
