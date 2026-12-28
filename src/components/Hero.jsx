import React from 'react'
import { Wash } from './Painting.jsx'

export default function Hero() {
  return (
    <header className="hero">
      <Wash n={1} style={{ width: 'max(820px, 72vw)', left: '-14%', top: '4%' }} />
      <Wash n={3} style={{ width: 'max(620px, 48vw)', right: '-12%', top: '16%' }} />

      <div className="hero__copy">
        <h1 aria-label="Phoebe & Ethan">
          <svg className="hero__names" viewBox="0 0 720 400" aria-hidden="true">
            <path id="line-1" d="M10 165 Q190 108 370 160 T720 170" fill="none" />
            <path id="line-2" d="M120 338 Q300 282 480 332 T860 340" fill="none" />
            <text fontSize="190"><textPath href="#line-1">Phoebe</textPath></text>
            <text fontSize="190"><textPath href="#line-2">&amp; Ethan</textPath></text>
          </svg>
        </h1>
        <p className="caps text-2xl md:text-[1.7rem] mt-6">
          12<sup className="text-[0.6em] ml-[2px]">th</sup> June 2027
        </p>
        <p className="mt-3 text-xl leading-relaxed">
          We're so excited to celebrate with you in West Sussex.
        </p>
      </div>

      <div className="hero__photo">
        <img src="/images/wedding-gif.gif" alt="Phoebe and Ethan in a photo booth, showing off the engagement ring" width="1061" height="1415" />
      </div>
    </header>
  )
}
