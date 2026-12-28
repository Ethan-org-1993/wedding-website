import React from 'react'
import Painting, { Wash } from './Painting.jsx'

const faqs = [
  {
    question: 'What should I wear?',
    answer: 'Placeholder — dress code details to follow.',
  },
  {
    question: 'Can I bring a plus one?',
    answer: 'Placeholder — plus one guidance to follow.',
  },
  {
    question: 'Are children welcome?',
    answer: "With the exception of babes in arms, we've chosen to make our wedding an adults-only celebration. We hope you understand and can enjoy the day off with us.",
  },
  {
    question: 'Will there be transport between the church and reception?',
    answer: 'Placeholder — transport details to follow.',
  },
  {
    question: 'What time does the evening end?',
    answer: 'Placeholder — timings to follow.',
  },
]

export default function FAQ() {
  return (
    <main className="page">
      <Wash n={2} style={{ width: 'max(760px, 70vw)', right: '-20%', top: '4%' }} />
      <div className="faq">
        <h1 className="initials mb-6">FAQ</h1>
        {faqs.map((faq) => (
          <details key={faq.question}>
            <summary>{faq.question}</summary>
            <p>{faq.answer}</p>
          </details>
        ))}
      </div>
      <div className="page__art page__art--small"><Painting name="cat" style={{ width: 'min(100%, 300px)', margin: '0 auto' }} /></div>
    </main>
  )
}
