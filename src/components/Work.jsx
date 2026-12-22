'use client'
import { useState, useRef, useEffect } from 'react'
import { motion, useInView } from 'framer-motion'
import { useReducedMotion } from './useReducedMotion'
import { Arrow, Label } from './Parts'
import './work.css'

const projects = [
  [
    'mail',
    'NLP · Information retrieval',
    'PolicyLens',
    'Search five policy documents and jump to the source page for each result. Compare how BM25, TF-IDF and hybrid search rank the same passages.',
    ['Python', 'BM25', 'TF-IDF', 'LSA'],
    'PolicyLens',
  ],
  [
    'ssh',
    'Machine learning · Image forensics',
    'Traceframe',
    'A study of 80,000 JPEGs tests whether a model can detect hidden data. An interactive heatmap shows what changed between two images.',
    ['Python', 'NumPy', 'scikit-learn'],
    'Traceframe',
  ],
  [
    'radar',
    'Financial ML · Optimization',
    'OptiMoney',
    'Forecasts volatility for 20 Indian stocks and finds the mix with the lowest estimated risk for a chosen return target.',
    ['Python', 'scikit-learn', 'SciPy', 'FastAPI'],
    'OptMoney',
  ],
  [
    'scanner',
    'Local LLMs · Application security',
    'LLM Vulnerability Scanner',
    'Uses Llama 3.2 locally to assess web applications. Reports rank findings by severity and map them to OWASP, ISO 27001 and NIST.',
    ['Ollama', 'Llama 3.2', 'Flask', 'CVSS'],
    'ollama-security-tool',
  ],
  [
    'intrusion',
    'Explainable AI · Network security',
    'AI Intrusion Detection',
    'Flags suspicious network traffic and uses SHAP and LIME to show which features influenced each prediction.',
    ['Python', 'SHAP', 'LIME'],
    'ai-ids',
  ],
]
const count = projects.length
const wrap = (i) => (i + count) % count
const number = (i) => String(i).padStart(2, '0')

export default function Work() {
  const [active, set] = useState(0)
  const [paused, pause] = useState(false),
    [hover, point] = useState(false)
  const drag = useRef(null),
    root = useRef(null)
  const inView = useInView(root, { amount: 0.3 })
  const reduced = useReducedMotion()
  const move = (n) => set((i) => wrap(i + n))
  useEffect(() => {
    if (paused || hover || !inView || reduced) return
    const timer = setInterval(() => set((i) => wrap(i + 1)), 6000)
    return () => clearInterval(timer)
  }, [paused, hover, inView, reduced, active])
  return (
    <section
      id="projects"
      ref={root}
      className="section"
      aria-label="Projects"
      aria-roledescription="carousel"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          pause(true)
          move(e.key === 'ArrowRight' ? 1 : -1)
        }
      }}
    >
      <div
        className="project-light"
        aria-hidden="true"
        style={{
          backgroundColor: ['#612a0f', '#142d60', '#551626', '#153833', '#492244', '#4c3117'][active],
        }}
      />
      <div className="wrap">
        <div className="worktop">
          <div>
            <Label>Selected work</Label>
            <h2>
              Projects<span className="end-dot">.</span>
            </h2>
          </div>
          <div className="arrows">
            {!reduced && (
              <button
                className="auto"
                type="button"
                aria-label={paused ? 'Start slideshow' : 'Pause slideshow'}
                onClick={() => pause(!paused)}
              >
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                  <path d={paused ? 'M3 2v12L14 8Z' : 'M3 2h3v12H3ZM10 2h3v12h-3Z'} />
                </svg>
              </button>
            )}
            <button
              className="circle"
              type="button"
              aria-label="Previous project"
              onClick={() => move(-1)}
            >
              <Arrow angle={180} />
            </button>
            <button className="circle" type="button" aria-label="Next project" onClick={() => move(1)}>
              <Arrow />
            </button>
          </div>
        </div>
        <div
          className="reel"
          onMouseEnter={() => {
            if (matchMedia('(hover:hover)').matches) point(true)
          }}
          onMouseLeave={() => point(false)}
          onFocus={() => pause(true)}
          onPointerDown={(e) => {
            drag.current = e.clientX
          }}
          onPointerCancel={() => (drag.current = null)}
          onPointerUp={(e) => {
            if (drag.current === null) return
            const distance = e.clientX - drag.current
            drag.current = null
            if (Math.abs(distance) > 54) {
              move(distance > 0 ? -1 : 1)
              pause(true)
            }
          }}
        >
          {[-2, -1, 0, 1, 2].map((offset) => {
            const i = wrap(active + offset),
              d = Math.abs(offset),
              [key, category, title, body, tags, repo] = projects[i]
            return (
              <motion.article
                key={key}
                className="project"
                data-main={!d}
                aria-hidden={d > 0}
                initial={false}
                animate={{
                  x: offset * (d === 2 ? 55 : 62) + '%',
                  scale: [1, 0.8, 0.65][d],
                  opacity: [1, 0.65, 0.18][d],
                }}
                transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 30 }}
                style={{
                  zIndex: 10 - d,
                  filter: 'blur(' + [0, 1.8, 4][d] + 'px) brightness(' + [1, 0.63, 0.35][d] + ')',
                }}
                onClick={() => {
                  if (d) move(Math.sign(offset))
                }}
              >
                <div className="still">
                  <img
                    src={'/images/' + key + '.webp'}
                    draggable="false"
                    alt=""
                    width="720"
                    height="720"
                  />
                </div>
                <div className="project-copy">
                  <div className="mono">{category}</div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                  <ul>
                    {tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  <a
                    className="quiet"
                    tabIndex={d ? -1 : 0}
                    href={'https://github.com/satvikTT/' + repo}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View on GitHub <Arrow size={17} angle={-45} />
                  </a>
                </div>
              </motion.article>
            )
          })}
        </div>
        <div className="project-dots">
          <span>{number(active + 1)}</span>
          {projects.map(([k, , t], i) => (
            <button
              key={k}
              onClick={() => {
                set(i)
                pause(true)
              }}
              aria-current={i === active ? 'true' : undefined}
              aria-label={'Show ' + t}
            />
          ))}
          <span>{number(count)}</span>
        </div>
      </div>
    </section>
  )
}
