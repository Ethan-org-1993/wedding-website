import React from 'react'
import Painting, { Wash } from './Painting.jsx'
import RSVPForm from './RSVPForm.jsx'

export default function RSVP() {
  return (
    <main className="page">
      <Wash n={1} style={{ width: 'max(760px, 74vw)', right: '-20%', top: '2%' }} />
      <div>
        <h1 className="initials mb-6">RSVP</h1>
        <p>
          We'd love to know if you can make it. Please use the form below to let us know.
        </p>
        <RSVPForm />
      </div>
      <div className="page__art"><Painting name="dancers" /></div>
    </main>
  )
}
