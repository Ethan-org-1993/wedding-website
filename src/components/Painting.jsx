import React, { useEffect, useRef, useState } from 'react'

const sizes = {
  church: [924, 628], garden: [1120, 666], lake: [1634, 570], table: [1008, 700], drinks: [540, 438],
  dancers: [580, 372], parasol: [492, 544], cat: [328, 468], rings: [980, 1040],
}

// A watercolour that spreads onto the page when it scrolls into view.
export default function Painting({ name, alt = '', className = '', style }) {
  const ref = useRef(null)
  const [wet, setWet] = useState(false)
  const [width, height] = sizes[name]

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setWet(true); watcher.disconnect() }
    }, { threshold: 0.2 })
    watcher.observe(ref.current)
    return () => watcher.disconnect()
  }, [])

  return (
    <img
      ref={ref}
      src={`/images/watercolour/${name}.webp`}
      alt={alt}
      width={width}
      height={height}
      className={`bloom ${wet ? 'is-wet' : ''} ${className}`}
      style={style}
    />
  )
}

export function Wash({ n, style }) {
  return <img src={`/images/watercolour/wash-${n}.webp`} alt="" className="wash" style={style} />
}
