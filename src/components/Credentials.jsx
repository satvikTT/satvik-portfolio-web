'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useReducedMotion } from './useReducedMotion'
import { Arrow, Label } from './Parts'
import './credentials.css'
const certificates = [
  [
    'osint',
    'OSINT & Intelligence',
    'Cyber Secured India & MKITOS',
    'Four-week course',
    'Open-source investigation and ethical intelligence gathering for social impact.',
  ],
  [
    'acmegrade',
    'Cyber Security Training',
    'Acmegrade · Mood Indigo',
    'Training',
    'Foundations of network security, threat identification and defensive tools.',
  ],
  [
    'becil',
    'Cyber Forensic · Level 1',
    'BECIL',
    'Certificate of participation',
    'I participated in the Level 1 programme at BECIL’s Cyber Forensic Centre of Excellence in May 2024.',
  ],
  [
    'ceh',
    'Certified Ethical Hacker (CEH)',
    'Exam preparation',
    'In progress',
    'I’m preparing for EC-Council’s Certified Ethical Hacker (CEH v13) exam.',
  ],
]
const indexOf = (i) => String(i + 1).padStart(2, '0')
export default function Credentials() {
  const [i, set] = useState(0),
    reduce = useReducedMotion()
  const [key, title, issuer, type, body] = certificates[i]
  const [status, setStatus] = useState({ becil: 'loading', ceh: 'loading' })
  const isCEH = key === 'ceh'
  const setImageStatus = (value) => setStatus((prev) => ({ ...prev, [key]: value }))
  const preview = '/proofs/' + key + '.jpg'
  const link = key === 'osint' ? '/proofs/osint.pdf' : preview
  const missing = status[key] === 'missing'
  const loading = status[key] === 'loading'
  return (
    <section id="certifications" className="section">
      <div className="wrap">
        <Label>Professional development</Label>
        <h2>
          Certifications<span className="end-dot">.</span>
        </h2>
        <div className="archive">
          <div className="files">
            {certificates.map(([slug, name, by], n) => (
              <button
                type="button"
                aria-pressed={n === i}
                style={
                  slug === 'ceh'
                    ? {
                        border: n === i ? '1px solid #ff754a' : '1px solid #ff754a42',
                        background: n === i ? '#ff754a15' : '#ff754a0a',
                        borderRadius: 12,
                        padding: 'clamp(11px, 1.3vw, 21px)',
                      }
                    : undefined
                }
                key={slug}
                onClick={() => set(n)}
                onMouseEnter={() => {
                  if (matchMedia('(hover:hover)').matches) set(n)
                }}
                onFocus={() => set(n)}
              >
                <span className="mono" aria-hidden="true">
                  {slug === 'ceh' ? <span style={{ color: '#ff916d' }}>●</span> : indexOf(n)}
                </span>
                <span>
                  {slug === 'ceh' && (
                    <span
                      style={{
                        display: 'block',
                        font: '600 11px/1.4 var(--mono)',
                        letterSpacing: '0.07em',
                        textTransform: 'uppercase',
                        color: '#ff916d',
                        marginBottom: 6,
                      }}
                    >
                      In progress
                    </span>
                  )}
                  <strong>{name}</strong>
                  <small>{by}</small>
                </span>
                <Arrow size={18} angle={n === i ? 0 : -45} />
              </button>
            ))}
          </div>
          <div className="paper-view" aria-live="polite">
            <div className="sheets">
              <div className="sheet ghost-a" />
              <div className="sheet ghost-b" />
              <AnimatePresence initial={false}>
                <motion.div
                  key={key}
                  className="sheet proof"
                  style={isCEH ? { background: '#170305' } : undefined}
                  initial={{ y: reduce ? 0 : 30, opacity: 0, rotate: reduce ? 0 : 6 }}
                  animate={{ y: 0, opacity: 1, rotate: 0 }}
                  exit={{ y: reduce ? 0 : -20, opacity: 0, rotate: reduce ? 0 : -5 }}
                  transition={{ duration: reduce ? 0 : 0.35 }}
                >
                  {missing ? (
                    <div className="pending">
                      <em>{isCEH ? 'CEH' : 'BECIL'}</em>
                      <span>{isCEH ? 'Exam preparation' : title}</span>
                      <small>{isCEH ? 'In progress' : 'Document available on request'}</small>
                    </div>
                  ) : (
                    <a href={loading ? undefined : link} target="_blank" rel="noopener">
                      <img
                        alt={isCEH ? 'CEH v13 exam preparation — in progress' : issuer + ' — ' + title}
                        src={preview}
                        onLoad={loading ? () => setImageStatus('ready') : undefined}
                        onError={key === 'becil' || isCEH ? () => setImageStatus('missing') : undefined}
                        loading="lazy"
                      />
                    </a>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="file-details">
              <span className="mono">{type}</span>
              <p>{body}</p>
              {loading ? (
                <span className="quiet" role="status">
                  {isCEH ? 'Loading image…' : 'Loading certificate…'}
                </span>
              ) : missing && isCEH ? null : missing ? (
                <a className="quiet" href="#contact">
                  Request a copy <Arrow angle={90} size={17} />
                </a>
              ) : (
                <a className="quiet" target="_blank" rel="noopener" href={link}>
                  {isCEH ? 'View image' : 'View certificate'} <Arrow angle={-45} size={17} />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
