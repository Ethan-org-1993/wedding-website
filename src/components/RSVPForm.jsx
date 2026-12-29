import React, { useEffect, useRef, useState } from 'react'

const SCRIPT = 'https://www.oursvp.app/widget/widget.js'
const EVENT_ID = 'J8CCfYMXXfIgYBYaJ7tU'

// The ouRSVP script can only start once per page load, so the form lives in one
// element that is moved in and out of the RSVP page. That also keeps a guest's
// half-finished answers if they look at another page and come back.
let host = null
let loading = null

function load() {
  if (loading) return loading
  host = document.createElement('div')
  host.id = 'rsvp-widget'
  window.oursvp = window.oursvp || function () {
    (window.oursvp.q = window.oursvp.q || []).push(arguments)
  }
  window.oursvp('init', { element: host, eventId: EVENT_ID, showBackBtn: false, language: 'english' })
  loading = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.id = 'oursvp' // the widget looks itself up by this id
    script.src = SCRIPT
    script.async = true
    script.onload = resolve
    script.onerror = reject
    document.head.appendChild(script)
  })
  return loading
}

export default function RSVPForm() {
  const slot = useRef(null)
  const [state, setState] = useState('loading')

  useEffect(() => {
    let here = true
    load().then(() => here && setState('ready'), () => here && setState('failed'))
    slot.current.appendChild(host)
    return () => {
      here = false
      host.remove()
    }
  }, [])

  return (
    <div className="mt-8">
      {state === 'loading' && <p role="status">Loading the form…</p>}
      {state === 'failed' && (
        <p role="alert">
          Sorry, the form couldn't load. Please refresh the page, or email us at{' '}
          <a href="mailto:wedding@phoebeandethan.com" className="link">wedding@phoebeandethan.com</a>.
        </p>
      )}
      <div ref={slot} />
    </div>
  )
}
