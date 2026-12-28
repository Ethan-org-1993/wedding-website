import React from 'react'
import Painting, { Wash } from './Painting.jsx'

const hotels = [
  { name: 'The Stonemasons Inn', location: 'Petworth', url: 'https://www.stonemasonspetworth.co.uk/' },
  { name: 'Badgers', location: 'Petworth', url: 'https://badgerspetworth.co.uk/' },
  { name: 'The Angel Inn', location: 'Petworth', url: 'https://angelinnpetworth.co.uk/' },
  { name: 'The Welldiggers Arms', location: 'Petworth', url: 'https://butcombe.com/the-welldiggers-arms-west-sussex/' },
  { name: 'The Old Railway Station', location: 'Petworth', url: 'https://www.old-station.co.uk/' },
  { name: 'The Kings Head Inn', location: 'Billingshurst', url: 'https://thekingsheadinn.pub/' },
  { name: 'Travelodge', location: 'Billingshurst', url: 'https://www.travelodge.co.uk/hotels/13/billingshurst-five-oaks-hotel' },
  { name: 'The Swan Inn', location: 'Fittleworth', url: 'http://www.swaninnfittleworth.com/', note: '2 night minimum stay' },
  { name: 'The Sportsman Inn', location: 'Amberley', url: 'https://thesportsmansussex.co.uk/' },
  { name: 'The Labouring Man', location: 'Coldwaltham', url: 'https://www.labouringman.com/' },
]

export default function Travel() {
  return (
    <main className="page">
      <Wash n={2} style={{ width: 'max(800px, 78vw)', right: '-22%', top: '0' }} />
      <div>
        <h1 className="script">Travel &amp; Stay</h1>

        <h2 className="script mt-10 mb-3">Accommodation</h2>
        <p>
          As the wedding is taking place near the Goodwood Estate, we recommend arranging accommodation as soon as you can as the local area can get busy if there are events.
        </p>
        <p className="mt-4">
          Aside from the hotels below, there are also lots of AirBnB / self-catered properties available in the local area.
        </p>
        <p className="mt-4 italic">
          With the exception of babes in arms, we've chosen to make our wedding an adults-only celebration. We hope you understand and can enjoy the day off with us.
        </p>
        <ul className="hotels mt-8">
          {hotels.map((hotel) => (
            <li key={hotel.name}>
              <a href={hotel.url} target="_blank" rel="noreferrer" className="link">{hotel.name}</a>
              {hotel.note && <span className="text-base text-ink/75">{hotel.note}</span>}
              <span>{hotel.location}</span>
            </li>
          ))}
        </ul>

        <h2 className="script mt-14 mb-3">Travel</h2>
        <p>
          Plenty of parking is available at the Church and Architectural Plants, you are welcome to leave your car at Architectural Plants and collect it on Sunday morning before 11am.
        </p>
      </div>
      <div className="page__art"><Painting name="garden" /></div>
    </main>
  )
}
