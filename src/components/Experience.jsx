'use client'
import { useEffect, useState, useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useReducedMotion } from './useReducedMotion'
import { Arrow, Label } from './Parts'
import './experience.css'

const jobs = [
  {
    name: 'CSDF UK',
    company: 'Cyber Security & Digital Forensics UK Ltd',
    role: 'Internship Mentor',
    period: 'Oct 2025 — Jan 2026',
    field: 'Cybersecurity & Innovation',
    body: 'I worked on cybersecurity research and online investigations as a remote mentor with the Cybersecurity & Innovation team.',
    file: 'csdf',
    color: '#ff633d',
  },
  {
    name: 'Redynox',
    company: 'Redynox',
    role: 'Cybersecurity Intern',
    period: 'Aug 2025 — Oct 2025',
    field: 'Infrastructure protection',
    body: 'I worked on identifying vulnerabilities, reducing risk and raising security awareness across digital infrastructure.',
    file: 'redynox',
    color: '#a8bbec',
  },
]
function Pass({ job, index, tilt, turn, flat }) {
  return (
    <motion.div className="lanyard" style={{ rotate: flat ? 0 : tilt, rotateY: flat ? 0 : turn }}>
      <div className="ribbon">
        <div>
          Satvik Bhagat <b>◆</b> Satvik Bhagat <b>◆</b>
        </div>
      </div>
      <div className="clasp">
        <div />
      </div>
      <div className="badge">
        <div className="id-card">
          <div className="slot" />
          <div className="print">
            <span>Internship</span>
            <span>0{index + 1} / 0{jobs.length}</span>
          </div>
          <div className="id-company">{job.name}</div>
          <div className="id-mid">
            <div className="id-photo" />
            <div className="id-right">
              <span>Remote</span>
              <svg viewBox="0 0 100 100" aria-hidden="true">
                {Array.from({ length: 12 }, (_, i) => (
                  <rect
                    key={i}
                    x="44"
                    width="12"
                    height="48"
                    fill="currentColor"
                    transform={'rotate(' + 30 * i + ' 50 50)'}
                  />
                ))}
              </svg>
            </div>
          </div>
          <div className="id-name">Satvik Bhagat</div>
          <div className="id-role">{job.role}</div>
          <div className="id-end">
            <div />
            <span>{job.period.match(/\d{4}/)?.[0]}</span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
export default function Experience() {
  const section = useRef(null),
    panel = useRef(null)
  const [active, choose] = useState(0)
  const flat = useReducedMotion()
  const angle = useMotionValue(-6),
    yaw = useMotionValue(0)
  const tilt = useSpring(angle, { stiffness: 105, damping: 8, mass: 0.85 })
  const turn = useSpring(yaw, { stiffness: 115, damping: 13 })
  const job = jobs[active]
  useEffect(() => {
    if (flat) return
    let frame = 0
    const update = () => {
      frame = 0
      const rect = section.current.getBoundingClientRect()
      if (rect.bottom < 0 || rect.top > innerHeight) return
      const max = rect.height - panel.current.offsetHeight
      if (max < 20) return
      const p = Math.max(0, Math.min(1, -rect.top / max))
      const i = Math.min(jobs.length - 1, Math.floor(p * jobs.length))
      choose(i)
      angle.set([-6, 5, -4][i] + Math.min(1, Math.max(-1, p * jobs.length - i - 0.5)) * 4)
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [flat, angle])
  function to(i) {
    const r = section.current.getBoundingClientRect(),
      distance = r.height - panel.current.offsetHeight
    if (flat || distance < 20) {
      choose(i)
      angle.set([-6, 5, -4][i])
      return
    }
    window.scrollTo({ top: scrollY + r.top + distance * ((i + 0.5) / jobs.length), behavior: 'smooth' })
  }
  return (
    <section id="internships" ref={section} aria-label="Internships">
      <div className="experience-pin" ref={panel} style={{ '--pass': job.color }}>
        <div className="wrap experience-layout">
          <div className="job">
            <div className="job-title">
              <Label>Field experience</Label>
              <h2>
                Internships<span className="end-dot">.</span>
              </h2>
            </div>
            <div
              className="hanger"
              aria-hidden="true"
              onPointerMove={(e) => {
                if (flat || e.pointerType === 'touch') return
                const r = e.currentTarget.getBoundingClientRect()
                const x = (e.clientX - r.left) / r.width - 0.5
                yaw.set(x * 42)
                angle.set(-x * 22)
              }}
              onPointerLeave={() => {
                angle.set([-6, 5, -4][active])
                yaw.set(0)
              }}
            >
              <Pass job={job} index={active} tilt={tilt} turn={turn} flat={flat} />
            </div>
            <div className="job-switch">
              {jobs.map((j, i) => (
                <button key={j.name} aria-pressed={i === active} onClick={() => to(i)}>
                  {j.name}
                </button>
              ))}
            </div>
            <div aria-live="polite" className="job-info">
              <motion.div
                key={job.name}
                initial={flat ? false : { y: 10, opacity: 0.3 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.35 }}
              >
                <div className="mono">{job.period} &nbsp; / &nbsp; Remote</div>
                <h3>{job.role}</h3>
                <h4>{job.company}</h4>
                <p>{job.body}</p>
                <a
                  href={'/proofs/' + job.file + '.pdf'}
                  className="quiet"
                  target="_blank"
                  rel="noopener"
                >
                  View completion {active ? 'certificate' : 'letter'} <Arrow angle={-45} size={18} />
                </a>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
