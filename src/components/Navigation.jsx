import React, { useEffect, useState } from 'react'

const items = [
  { id: 'details', label: 'The Details' },
  { id: 'travel', label: 'Travel & Stay' },
  { id: 'gifts', label: 'Gifts' },
  { id: 'faq', label: 'FAQ' },
]

export function RSVPLink() {
  return (
    <a href="#/rsvp" className="button">
      <img src="/images/love-letter.png" alt="" width="22" height="22" />
      RSVP
    </a>
  )
}

export default function Navigation({ page }) {
  const [raised, setRaised] = useState(false)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const onScroll = () => setRaised(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Choosing the link you are already on doesn't change the address, so scroll by hand
  const revisit = (id) => {
    setMenu(false)
    if (window.location.hash !== `#/${id}`) return
    if (id === 'details') document.getElementById('details')?.scrollIntoView({ behavior: 'smooth' })
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const links = items.map((item) => (
    <a
      key={item.id}
      href={`#/${item.id}`}
      onClick={() => revisit(item.id)}
      aria-current={page === item.id ? 'page' : undefined}
      className="nav__item"
    >
      {item.label}
    </a>
  ))

  return (
    <nav className={`nav ${raised ? 'is-raised' : ''} ${menu ? 'is-menu' : ''}`} aria-label="Main">
      <div className="nav__row">
        <div>
          <button type="button" className="nav__toggle" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            {menu ? 'Close' : 'Menu'}
          </button>
          {!menu && <div className="nav__items">{links}</div>}
        </div>
        <a href="#/" onClick={() => revisit('')} aria-label="Phoebe and Ethan, home">
          <img src="/images/watercolour/monogram.webp" alt="" className="nav__mark" width="900" height="882" />
        </a>
        <RSVPLink />
      </div>
      {menu && <div className="nav__items">{links}</div>}
    </nav>
  )
}
