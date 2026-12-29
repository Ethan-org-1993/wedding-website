import React, { useState } from 'react'
import Navigation from './components/Navigation.jsx'
import HomePage from './components/HomePage.jsx'
import Travel from './components/Travel.jsx'
import Gifts from './components/Gifts.jsx'
import RSVP from './components/RSVP.jsx'
import FAQ from './components/FAQ.jsx'
import Sheet from './components/Sheet.jsx'
import Invitation, { isOpened } from './components/Invitation.jsx'
import useRoute from './useRoute.js'

const pages = { home: HomePage, travel: Travel, gifts: Gifts, rsvp: RSVP, faq: FAQ }

export default function App() {
  const [opened, setOpened] = useState(isOpened)
  const [coverGone, setCoverGone] = useState(opened)

  return (
    <>
      {opened && <Site />}
      {!coverGone && <Invitation onOpen={() => setOpened(true)} onOpened={() => setCoverGone(true)} />}
    </>
  )
}

function Site() {
  const page = useRoute()
  const Page = pages[page]

  return (
    <div className="site font-display">
      <Navigation page={page} />
      {page === 'home' ? <Page /> : <Sheet key={page} inner><Page /></Sheet>}
    </div>
  )
}
