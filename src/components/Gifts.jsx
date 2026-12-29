import React from 'react'
import Painting, { Wash } from './Painting.jsx'

export default function Gifts() {
  return (
    <main className="page">
      <Wash n={3} style={{ width: 'max(760px, 66vw)', right: '-16%', top: '2%' }} />
      <div>
        <h1 className="script mb-8">Gifts</h1>
        <p>
          Your presence is the only gift we need. If you would still like to
          give something, we have put together a gift list with The Wedding
          Shop.
        </p>
        <p className="mt-4">
          We are grateful for your love and support and can’t wait to celebrate
          together.
        </p>
        <a href="https://www.weddingshop.com/giftlist/phoebeandethan" target="_blank" rel="noopener noreferrer" className="button mt-8">
          View our gift list
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <div className="page__art"><Painting name="parasol" /></div>
    </main>
  )
}
