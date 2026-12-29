import React from 'react'

export default function Footer() {
  return (
    <footer className="pb-12 px-6 text-center text-base text-ink/80">
      <p>
        Contact us<span className="font-serif">:</span>{' '}
        <a href="mailto:wedding@phoebeandethan.com" className="link">wedding@phoebeandethan.com</a>
      </p>
      <p className="mt-2"><span className="font-serif">©</span> {new Date().getFullYear()} Phoebe &amp; Ethan</p>
    </footer>
  )
}
