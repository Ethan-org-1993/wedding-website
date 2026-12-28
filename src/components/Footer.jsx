import React from 'react'

export default function Footer() {
  return (
    <footer className="pb-10 px-6 text-center text-base text-ink/75">
      <p><span className="font-serif">©</span> {new Date().getFullYear()} Phoebe &amp; Ethan</p>
      <p className="mt-1">Made with love • 12 June 2027</p>
    </footer>
  )
}
