'use client'

import { useState, useEffect, useRef, useLayoutEffect } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import './GlassSidebar.css'

const links = [
  ['home', 'Home', 'M3 10 12 3l9 7v10H15v-7H9v7H3Z'],
  ['projects', 'Projects', 'm12 3 10 5-10 5L2 8z M2 12l10 5 10-5M2 16l10 5 10-5'],
  ['skills', 'Skills', 'm7 7-5 5 5 5m10-10 5 5-5 5m-3-13-4 16'],
  [
    'internships',
    'Internships',
    'M4 7h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2ZM8 7V4h8v3M2 11q10 5 20 0M12 12v3',
  ],
  ['education', 'Education', 'M1 9l11-5 11 5-11 5zM6 12v5q6 5 12 0v-5m4-2v7'],
  ['certifications', 'Certifications', 'M18 9a6 6 0 1 1-12 0 6 6 0 1 1 12 0ZM8 14 7 22l5-3 5 3-1-8'],
  ['contact', 'Contact', 'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2Zm-2 2 10 7 10-7'],
]
function Icon({ d }) {
  return (
    <svg
      aria-hidden="true"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  )
}
export default function GlassSidebar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const [dark, setDark] = useState(false)
  const [query, setQuery] = useState('')
  const root = useRef(null),
    toggle = useRef(null),
    search = useRef(null)
  const results = links.filter(([, name]) => name.toLowerCase().includes(query.trim().toLowerCase()))
  function close() {
    setOpen(false)
    setQuery('')
  }
  const focusPending = useRef(false)
  function find() {
    if (open) search.current?.focus()
    else {
      focusPending.current = true
      setOpen(true)
    }
  }
  useLayoutEffect(() => {
    if (open && focusPending.current) {
      search.current?.focus({ preventScroll: true })
      focusPending.current = false
    }
  }, [open])
  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id)).filter(Boolean)
    function track() {
      const current = sections.filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.4).at(-1)
      setActive(current?.id || 'home')
    }
    function outside(e) {
      if (!root.current?.contains(e.target)) close()
    }
    function keys(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        find()
      }
      if (e.key === 'Escape' && root.current?.contains(document.activeElement)) {
        close()
        toggle.current?.focus()
      }
    }
    track()
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('resize', track)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', keys)
    return () => {
      window.removeEventListener('scroll', track)
      window.removeEventListener('resize', track)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', keys)
    }
  }, [open])
  return (
    <MotionConfig reducedMotion="user">
      <nav ref={root} className="glassDock" aria-label="Portfolio" data-open={open} data-dark={dark}>
        <button
          ref={toggle}
          className="gdToggle"
          aria-controls="gdMenu"
          aria-expanded={open}
          aria-label={open ? 'Collapse menu' : 'Expand menu'}
          onClick={() => (open ? close() : setOpen(true))}
        >
          <Icon d="m9 6 6 6-6 6" />
        </button>
        <div className="gdInner" id="gdMenu">
          <div className="gdHead">
            <span className="gdOrb" aria-hidden="true">
              SB
            </span>
            <span className="gdLabel">
              <strong>Satvik Bhagat</strong>
            </span>
          </div>
          <div className="gdSearch">
            <button aria-label="Search sections" type="button" onClick={find} data-tip="Search">
              <Icon d="M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6" />
            </button>
            <input
              ref={search}
              disabled={!open}
              placeholder="Search sections"
              aria-label="Filter sections"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation()
                if (e.key === 'Enter') root.current.querySelector('.gdLink')?.click()
                if (e.key === 'Escape') {
                  close()
                  toggle.current.focus()
                }
              }}
            />
            <kbd>Ctrl K</kbd>
          </div>
          {['Portfolio', 'Background'].map((group, i) => {
            const rows = results.filter((row) => links.indexOf(row) < 3 === (i === 0))
            return (
              rows.length > 0 && (
                <div key={group}>
                  <div className="gdGroup">
                    <span className="gdLabel">{group}</span>
                  </div>
                  {rows.map(([id, name, path]) => (
                    <a
                      key={id}
                      href={'#' + id}
                      aria-label={name}
                      data-tip={name}
                      className="gdLink"
                      aria-current={active === id ? 'location' : undefined}
                      onClick={close}
                    >
                      {active === id && (
                        <motion.span
                          className="gdBubble"
                          layoutId="portfolio-selection"
                          transition={{ type: 'spring', stiffness: 410, damping: 34 }}
                        />
                      )}
                      <Icon d={path} />
                      <span className="gdLabel">{name}</span>
                    </a>
                  ))}
                </div>
              )
            )
          })}
          {!results.length && <p role="status">No matching section</p>}
          <div className="gdBottom">
            <button
              className="gdLink"
              aria-label="Dark glass"
              aria-pressed={dark}
              data-tip="Dark glass"
              onClick={() => setDark(!dark)}
            >
              <Icon d="M20.5 14.5A9 9 0 0 1 9.5 3.4a9 9 0 1 0 11 11.1Z" />
              <span className="gdLabel">Dark glass</span>
              <span className="gdSwitch" />
            </button>
            <a
              className="gdResume"
              aria-label="Open résumé"
              href="/resume.pdf"
              target="_blank"
              rel="noopener"
              data-tip="Résumé"
              onClick={close}
            >
              <span className="gdPhoto" />
              <span className="gdLabel">
                <strong>Résumé</strong>
                <small>Open PDF</small>
              </span>
              <Icon d="M6 18 18 6M7 6h11v11" />
            </a>
          </div>
        </div>
      </nav>
    </MotionConfig>
  )
}
