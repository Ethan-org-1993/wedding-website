import { useEffect } from 'react'
import { createBrush, paintRoad, samplePath, xAt } from './road.js'

const MAX_PIXELS = 9_000_000

// Finds the gaps left for the road between the stops, paints a road through
// them, and drives the car along it as the page scrolls.
export default function useRoad(journeyRef, canvasRef, carRef) {
  useEffect(() => {
    const journey = journeyRef.current
    const canvas = canvasRef.current
    const car = carRef.current
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let samples, brush, brushed, frame, carW, carH, first, last
    let front = 0
    let carY = null
    let size = ''
    let facingLeft = null
    let clock = 0

    const build = () => {
      const box = journey.getBoundingClientRect()
      const next = `${Math.round(box.width)}x${Math.round(box.height)}`
      if (next === size || !box.width) return
      size = next
      const W = box.width
      const H = box.height
      const wide = window.matchMedia('(min-width: 861px)').matches

      const points = []
      const gaps = [...journey.querySelectorAll('.stop__road')]
      gaps.forEach((gap, i) => {
        const r = gap.getBoundingClientRect()
        const x = r.left + r.width / 2 - box.left
        const top = r.top - box.top
        const bottom = r.bottom - box.top
        if (i && wide) {
          // swing out through the open space between two stops
          const from = points[points.length - 1]
          points.push([W * (i % 2 ? 0.63 : 0.32), (from[1] + top) / 2])
        }
        if (i === 0) {
          const door = journey.querySelector('[data-road-start]').getBoundingClientRect()
          points.push([door.left + door.width * 0.7 - box.left, door.bottom - box.top - door.height * 0.06])
          if (!wide) {
            const words = journey.querySelector('.stop__text').getBoundingClientRect()
            points.push([x, words.top - box.top], [x, bottom])
          }
        } else {
          // hold the lane beside the words
          const [from, to] = wide ? [0.3, 0.8] : [0.26, 0.93]
          points.push([x, top + r.height * from], [x, top + r.height * to])
        }
      })

      samples = samplePath(points)
      first = points[0][1]
      last = points[points.length - 1][1]
      const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(MAX_PIXELS / (W * H)))
      brush = createBrush(canvas, paintRoad(samples, W, H, wide ? 84 : 32, scale), scale)
      brushed = -1
      carW = car.offsetWidth
      carH = car.offsetHeight
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const tick = (now) => {
      const elapsed = Math.min(400, now - clock)
      clock = now
      frame = 0
      if (!samples) return
      const top = journey.getBoundingClientRect().top
      const vh = window.innerHeight
      const target = Math.min(last - carH * 1.1, Math.max(first + carH * 0.55, vh * 0.56 - top))
      if (carY === null || still) carY = target
      carY += (target - carY) * (1 - Math.exp(-elapsed / 150))
      if (Math.abs(target - carY) < 0.3) carY = target

      const wet = still ? Infinity : vh * 1.05 - top
      front = Math.max(front, wet)
      if (front !== brushed) {
        brush(Math.min(front, journey.offsetHeight + 300))
        brushed = front
      }

      const x = xAt(samples, carY)
      const lean = xAt(samples, carY + 40) - xAt(samples, carY - 40)
      if (facingLeft === null || Math.abs(lean) > 14) {
        const left = lean < 0
        if (left !== facingLeft) car.classList.toggle('faces-left', left)
        facingLeft = left
      }
      const tilt = Math.max(-5, Math.min(5, -lean * 0.03))
      car.style.transform = `translate(${x - carW / 2}px, ${carY - carH * 0.62}px) rotate(${tilt}deg)`
      if (carY !== target) frame = requestAnimationFrame(tick)
    }

    const wake = () => {
      if (frame) return
      clock = performance.now()
      frame = requestAnimationFrame(tick)
    }
    const observer = new ResizeObserver(build)
    observer.observe(journey)
    build()
    window.addEventListener('scroll', wake, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', wake)
      cancelAnimationFrame(frame)
    }
  }, [journeyRef, canvasRef, carRef])
}
