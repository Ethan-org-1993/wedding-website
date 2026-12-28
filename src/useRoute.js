import { useEffect, useState } from 'react'

const PAGES = ['travel', 'gifts', 'rsvp', 'faq']

function read() {
  const id = window.location.hash.replace(/^#\/?/, '')
  if (id === 'details') return { page: 'home', details: true }
  return { page: PAGES.includes(id) ? id : 'home', details: false }
}

// Hash links work on GitHub Pages without server rules, and give guests a
// working back button and shareable links.
export default function useRoute() {
  const [route, setRoute] = useState(read)

  useEffect(() => {
    const onChange = () => setRoute(read())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  useEffect(() => {
    if (route.details) document.getElementById('details')?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [route])

  return route.page
}
