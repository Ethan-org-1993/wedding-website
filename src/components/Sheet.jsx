import React from 'react'
import Footer from './Footer.jsx'

// The sheet of paper everything is painted on, laid over the striped background.
export default function Sheet({ inner, children }) {
  return (
    <div className={`sheet ${inner ? 'sheet--inner' : ''}`}>
      {children}
      <Footer />
    </div>
  )
}
