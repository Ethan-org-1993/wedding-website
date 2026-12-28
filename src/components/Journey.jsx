import React, { useRef } from 'react'
import Painting, { Wash } from './Painting.jsx'
import useRoad from './useRoad.js'

// The order of the day, laid out like the painted map in the invitation.
export default function Journey() {
  const journey = useRef(null)
  const canvas = useRef(null)
  const car = useRef(null)
  useRoad(journey, canvas, car)

  return (
    <section id="details" ref={journey} className="journey" aria-label="The Details">
      <canvas ref={canvas} className="journey__road" aria-hidden="true" />
      <div ref={car} className="journey__car" aria-hidden="true">
        <img src="/images/watercolour/car.webp" alt="" width="388" height="320" />
      </div>

      <Stop
        art={<div data-road-start><Painting name="church" alt="Watercolour of the church" className="w-full h-auto" /></div>}
      >
        <img src="/images/watercolour/rings.webp" alt="" width="70" height="74" className="mb-4" />
        <h2 className="script">Ceremony</h2>
        <p className="caps">Saint Anthony &amp; Saint George, Duncton</p>
        <p className="caps stop__time">2pm</p>
        <MapLink q="Saint+Anthony+%26+Saint+George,+Duncton" place="the church" />
      </Stop>

      <Stop open wash={<Wash n={1} style={{ width: 'max(900px, 78vw)', left: '-14%', top: '-70%' }} />} art={<Trees />}>
        <h2 className="script">Travel to the Reception</h2>
        <p className="caps stop__time">3pm</p>
        <p>
          Plenty of parking is available at the Church and Architectural Plants.{' '}
          <a className="link" href="#/travel">Travel &amp; Stay</a>
        </p>
      </Stop>

      <Stop
        flip
        wash={<Wash n={2} style={{ width: 'max(900px, 80vw)', right: '-16%', top: '-22%' }} />}
        art={<Painting name="garden" alt="Watercolour of the cypress-lined drive at Architectural Plants" />}
      >
        <h2 className="script">Architectural Plants</h2>
        <p className="caps">Billingshurst</p>
        <p>Join us for cocktails, dinner, and dancing among the greenery.</p>
        <MapLink q="Architectural+Plants,+Billingshurst" place="Architectural Plants" />
      </Stop>

      <Stop art={<Painting name="lake" alt="Watercolour of the lake and its wooden summerhouse" />}>
        <Painting name="drinks" className="w-[min(250px,70%)] h-auto mb-4" />
        <h2 className="script">Celebratory Drinks</h2>
        <p className="caps">
          Cocktails &amp; canap<span className="e-acute">e</span>s by the lake
        </p>
        <p className="caps stop__time">4pm</p>
      </Stop>

      <Stop
        flip
        wash={<Wash n={1} style={{ width: 'max(900px, 84vw)', right: '-20%', top: '-26%', transform: 'scaleX(-1)' }} />}
        art={<Painting name="table" alt="Watercolour of a long table laid beneath palm trees" />}
      >
        <h2 className="script">Wedding Breakfast</h2>
        <p className="caps">A feast under the trees!</p>
        <p className="caps stop__time">6pm</p>
      </Stop>

      <Stop
        wash={<Wash n={3} style={{ width: 'max(800px, 74vw)', left: '-12%', top: '-12%' }} />}
        art={
          <>
            <Flecks />
            <img src="/images/watercolour/mirror-ball.webp" alt="" className="ball" width="1145" height="1140" />
            <Painting name="dancers" alt="Watercolour of guests dancing" style={{ width: '78%', margin: '0 auto' }} />
          </>
        }
      >
        <h2 className="script">Party Time!</h2>
        <p className="caps">Dance the night away</p>
        <p className="caps stop__time">8pm</p>
      </Stop>
    </section>
  )
}

function Trees() {
  return (
    <div className="grove">
      {[1, 2, 3].map((n) => <img key={n} src="/images/watercolour/trees.webp" alt="" width="446" height="1200" loading="lazy" />)}
    </div>
  )
}

function Stop({ art, children, flip, open, wash }) {
  return (
    <div className={`stop ${flip ? 'stop--flip' : ''} ${open ? 'stop--open' : ''}`}>
      {wash}
      {art && <div className="stop__art">{art}</div>}
      <div className="stop__road" aria-hidden="true" />
      <div className="stop__text">{children}</div>
    </div>
  )
}

function MapLink({ q, place }) {
  return (
    <p>
      <a className="link" target="_blank" rel="noreferrer" href={`https://maps.google.com/?q=${q}`} aria-label={`Open map for ${place}`}>
        Open map
      </a>
    </p>
  )
}

const colours = ['#E9D8D2', '#F0C3BF', '#BFD9DC', '#DCE5E1', '#D9C7A5']

// Light thrown by the mirror ball
function Flecks() {
  return Array.from({ length: 34 }, (_, i) => {
    const angle = i * 2.4
    const reach = 16 + ((i * 37) % 40)
    const size = 8 + ((i * 7) % 13)
    return (
      <span
        key={i}
        className="fleck"
        aria-hidden="true"
        style={{
          left: `${50 + Math.cos(angle) * reach}%`,
          top: `${40 + Math.sin(angle) * reach}%`,
          width: size,
          height: size * 0.8,
          background: colours[i % colours.length],
          rotate: `${(i * 23) % 50 - 25}deg`,
          '--dx': `${(i % 2 ? 1 : -1) * (12 + (i % 5) * 5)}px`,
          '--t': `${3 + (i % 5) * 0.8}s`,
          '--d': `${-(i % 9) * 0.6}s`,
        }}
      />
    )
  })
}
