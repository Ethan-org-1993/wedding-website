import React from 'react'
import Painting, { Wash } from './Painting.jsx'

export default function RSVP() {
  return (
    <main className="page">
      <Wash n={1} style={{ width: 'max(760px, 74vw)', right: '-20%', top: '2%' }} />
      <div>
        <h1 className="initials mb-6">RSVP</h1>
        <p>
          We'd love to know if you can make it. Please use the form below to let us know.
        </p>
        <div className="mt-10 border-y border-fern/30 flex flex-col items-center gap-4 py-14">
          <img src="/images/love-letter.png" alt="" width="56" height="56" className="opacity-80" />
          <p>RSVP form coming soon</p>
        </div>
      </div>
      <div className="page__art"><Painting name="dancers" /></div>
    </main>
  )
}
