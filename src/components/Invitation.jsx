import React, { useState } from 'react'

const STORAGE_KEY = 'pe_opened'

export function isOpened() {
  return localStorage.getItem(STORAGE_KEY) === '1'
}

// The closed invitation: two striped doors that swing open onto the site.
// Guests who have already opened it go straight in.
export default function Invitation({ onOpen, onOpened }) {
  const [open, setOpen] = useState(false)

  const handleOpen = () => {
    if (open) return
    localStorage.setItem(STORAGE_KEY, '1')
    setOpen(true)
    onOpen()
    setTimeout(onOpened, 2000)
  }

  return (
    <div className={`gate font-display ${open ? 'is-open' : ''}`}>
      <div className="gate__door gate__door--left" />
      <div className="gate__door gate__door--right" />
      <div className="gate__label">
        <img
          src="/images/watercolour/monogram.webp"
          alt="Phoebe and Ethan"
          width="900"
          height="882"
          className="w-40 h-auto mx-auto mb-8"
        />
        <button type="button" onClick={handleOpen} className="button w-full">
          Enter
        </button>
      </div>
    </div>
  )
}
