import React from 'react'
import Hero from './Hero.jsx'
import Journey from './Journey.jsx'
import Painting, { Wash } from './Painting.jsx'
import Sheet from './Sheet.jsx'
import { RSVPLink } from './Navigation.jsx'

export default function HomePage() {
  return (
    <main>
      <Hero />
      <Sheet>
        <Journey />
        <section className="farewell">
          <Wash n={2} style={{ width: 'max(700px, 60vw)', left: '50%', top: '-10%', transform: 'translateX(-50%)' }} />
          <Painting name="cat" className="mx-auto w-[170px] h-auto" alt="Watercolour of a tabby cat sipping a spritz" />
          <p className="script text-5xl md:text-6xl mt-8 mb-8">Will you join us?</p>
          <RSVPLink />
        </section>
      </Sheet>
    </main>
  )
}
