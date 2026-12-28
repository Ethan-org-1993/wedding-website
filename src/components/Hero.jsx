import React from 'react'
import ScrollCue from './ScrollCue.jsx'

export default function Hero() {
  return (
    <header className="hero">
      <img
        className="hero__photo"
        src="/images/wedding-gif.gif"
        alt="Phoebe and Ethan in a photo booth, showing off the engagement ring"
        width="1061"
        height="1415"
      />

      <h1 className="hero__names" aria-label="Phoebe & Ethan">
        <svg className="hero__line" viewBox="0 0 1000 186" aria-hidden="true">
          <path id="names" d="M0 118 Q500 208 1000 118" fill="none" />
          <text fontSize="176"><textPath href="#names" startOffset="50%" textAnchor="middle">Phoebe &amp; Ethan</textPath></text>
        </svg>
        <svg className="hero__stack" viewBox="0 0 560 318" aria-hidden="true">
          <path id="name-1" d="M0 118 Q280 158 560 118" fill="none" />
          <path id="name-2" d="M0 276 Q280 316 560 276" fill="none" />
          <text fontSize="178"><textPath href="#name-1" startOffset="50%" textAnchor="middle">Phoebe</textPath></text>
          <text fontSize="178"><textPath href="#name-2" startOffset="50%" textAnchor="middle">&amp; Ethan</textPath></text>
        </svg>
      </h1>

      <div className="hero__card">
        <p className="caps text-xl md:text-2xl">
          12<sup className="text-[0.6em] ml-[2px]">th</sup> June 2027
        </p>
        <p className="mt-2 text-xl leading-relaxed">
          We're so excited to celebrate with you in West Sussex.
        </p>
      </div>

      <ScrollCue />
    </header>
  )
}
