'use client'
import { useState } from 'react'
import { Arrow, Label } from './Parts'
import './contact.css'

const email = 'satvikbhagat2705@gmail.com'
const channels = [
  ['GitHub', '@satvikTT', 'https://github.com/satvikTT'],
  ['LinkedIn', 'satvik-bhagat2705', 'https://www.linkedin.com/in/satvik-bhagat2705/'],
  ['Email', email, 'mailto:' + email],
]
export default function Contact() {
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  async function send(e) {
    e.preventDefault()
    if (status === 'sending') return
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    setStatus('sending')
    setError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const body = await res.json()
      if (!res.ok || !body.saved) {
        setError(body.error || 'Unable to save this message. Please email me directly.')
        setStatus('')
        return
      }
      setStatus(body.local ? 'local' : 'sent')
    } catch {
      setStatus('')
      setError('I couldn’t confirm your submission. Please email me directly.')
    }
  }
  return (
    <section id="contact">
      <div className="wrap">
        <Label>Get in touch</Label>
        <h2>
          Let's build
          <br />
          <em>something</em>
          <span className="end-dot">.</span>
        </h2>
        <div className="contact-body">
          <div className="channels">
            <p>
              I'm open to research collaborations, internships and freelance projects, especially where
              AI meets security.
            </p>
            {channels.map(([label, handle, url]) => (
              <a
                key={label}
                href={url}
                target={label === 'Email' ? undefined : '_blank'}
                rel="noopener noreferrer"
              >
                <span className="mono">{label}</span>
                <span>
                  {handle} <Arrow size={15} angle={-45} />
                </span>
              </a>
            ))}
            <div className="interests">
              <span className="mono">Open to</span>
              <ul>
                {['Internships', 'Research', 'Freelance', 'Full-time (2027)'].map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
          <div aria-live="polite">
            {['sent', 'local'].includes(status) ? (
              <div className="receipt" role="status">
                <h3>
                  {status === 'local' ? 'Saved locally' : 'Message received'}
                  <span className="end-dot">.</span>
                </h3>
                <p>
                  {status === 'local'
                    ? 'Test mode. This message is in the local inbox. No email was sent.'
                    : 'Thank you for getting in touch. I’ll reply by email.'}
                </p>
                <button className="quiet" onClick={() => setStatus('')}>
                  Send another <Arrow />
                </button>
              </div>
            ) : (
              <form onSubmit={send}>
                <label>
                  <span className="mono">Name</span>
                  <input
                    required
                    name="name"
                    autoComplete="name"
                    maxLength={90}
                    placeholder="Your full name"
                  />
                </label>
                <label>
                  <span className="mono">Email</span>
                  <input
                    required
                    name="email"
                    autoComplete="email"
                    type="email"
                    maxLength={254}
                    placeholder="your@email.com"
                  />
                </label>
                <label className="trap" aria-hidden="true">
                  Website
                  <input tabIndex={-1} name="website" autoComplete="off" />
                </label>
                <label>
                  <span className="mono">Message</span>
                  <textarea
                    required
                    name="message"
                    maxLength={4000}
                    rows={4}
                    placeholder="What's on your mind?"
                  />
                </label>
                <button className="pill" disabled={status === 'sending'}>
                  {status === 'sending' ? 'Sending…' : 'Send message'} <Arrow size={18} />
                </button>
                <p className="privacy">I’ll use your details to reply to your message.</p>
                {error && (
                  <p className="error" role="alert">
                    {error} <a href={'mailto:' + email}>{email}</a>
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
        <footer>
          <span className="signature">Satvik Bhagat</span>
          <span className="mono">© {new Date().getFullYear()}</span>
          <a href="#home">
            Back to top <Arrow angle={-90} size={16} />
          </a>
        </footer>
      </div>
    </section>
  )
}
