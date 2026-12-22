'use client'

import { useEffect, useRef, useState } from 'react'
import { Label } from './Parts'
import { mountAtlas, makeSky, indiaScale, campusMarkers, campusLines } from './educationGlobe'
import './education.css'

const degrees = [
  {
    place: 'Delhi',
    campus: 'Delhi campus',
    logo: 'nfsu',
    name: 'National Forensic Sciences University',
    type: 'B.Tech',
    status: 'Completed',
    course: 'Computer Science Engineering',
    detail: 'Specialization in Cyber Security',
    marks: [
      ['SPI', '9.13'],
      ['Percentage', '86.5%'],
    ],
    note: 'An Institute of National Importance under the Ministry of Home Affairs, Government of India.',
  },
  {
    place: 'Kharagpur',
    campus: 'Kharagpur, West Bengal',
    logo: 'iit',
    name: 'Indian Institute of Technology Kharagpur',
    type: 'M.Tech',
    status: 'Pursuing',
    course: 'Artificial Intelligence',
    detail: 'Admitted through GATE DA 2026',
    marks: [
      ['Current SGPA', '8.54'],
      ['Semester', '02'],
    ],
    note: 'Founded in 1951, IIT Kharagpur is India’s first IIT and an Institute of National Importance.',
  },
]
const exams = [
  ['CS', '2025', 'Computer Science and Information Technology'],
  ['CS', '2026', 'Computer Science and Information Technology'],
  ['DA', '2026', 'Data Science and Artificial Intelligence'],
]
function Icon({ kind, size = 17 }) {
  const icons = {
    focus: (
      <>
        <circle cx="12" cy="12" r="7.25" />
        <circle cx="12" cy="12" r="2.2" />
        <path d="M12 1v4M1 12h4m7 7v4m7-11h4" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <ellipse cx="12" cy="12" rx="4" ry="9" />
        <path d="M3 12h18" />
      </>
    ),
    pin: (
      <>
        <path d="M19.5 10c0 5.3-7.5 12-7.5 12S4.5 15.3 4.5 10a7.5 7.5 0 1 1 15 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    check: <path d="m4 12 5 5L20 6" />,
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[kind]}
    </svg>
  )
}

function University({ degree, focus, onSelect, show }) {
  const { place, campus, type, status, course, detail, logo, name, marks, note } = degree
  return (
    <article
      className={'study study-' + logo}
      data-focus={focus}
      data-visible={show}
      aria-labelledby={'uni-' + logo}
    >
      <div className="study-bar">
        <span>{type}</span>
        <span>
          <i />
          {status}
        </span>
      </div>
      <div className="study-school">
        <div className="study-seal">
          <img loading="lazy" src={'/education/' + logo + '.png'} alt="" />
        </div>
        <div>
          <h3 id={'uni-' + logo}>{name}</h3>
          <p className="study-place">
            <Icon kind="pin" size={14} />
            {campus}
          </p>
        </div>
      </div>
      <div className="study-course">
        <h4>{course}</h4>
        <p>{detail}</p>
      </div>
      <dl className="study-scores">
        {marks.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="study-note">{note}</p>
      <button
        type="button"
        className="study-find"
        onClick={onSelect}
        aria-pressed={focus}
        aria-label={focus ? 'Show both campuses' : 'Focus on ' + place + ' campus'}
      >
        <Icon kind={focus ? 'globe' : 'focus'} size={16} />
        {focus ? 'Show both campuses' : 'Locate campus'}
      </button>
    </article>
  )
}

function Globe({ campus, onSelect }) {
  const frame = useRef(null)
  useEffect(() => {
    const atlas = mountAtlas(frame.current)
    return () => atlas.dispose()
  }, [])
  return (
    <div className="study-map" ref={frame} data-target={campus} style={{ '--india-scale': indiaScale }}>
      <div className="study-earth" aria-hidden="true">
        <div className="study-glow" />
        <canvas className="study-planet" />
      </div>
      <svg className="study-lines" viewBox="0 0 600 600" aria-hidden="true">
        {Object.entries(campusLines).map(([name, path]) => (
          <path key={name} data-line={name} d={path} />
        ))}
      </svg>
      {degrees.map(({ place, logo }, i) => (
        <div className={'study-location mark-' + logo} key={logo} data-focus={i === campus}>
          <span className="study-marker" style={campusMarkers[i]} aria-hidden="true" />
          <button
            type="button"
            aria-label={
              i === campus ? 'Clear ' + place + ' highlight' : 'Highlight ' + place + ' campus'
            }
            aria-pressed={i === campus}
            onClick={() => onSelect(i)}
          >
            {place}
          </button>
        </div>
      ))}
    </div>
  )
}
export default function Education() {
  const [campus, setCampus] = useState(-1)
  const [visible, showDegree] = useState(1)
  const reset = () => setCampus(-1)
  const focus = (i) => {
    showDegree(i)
    setCampus(i)
  }
  const choose = (i) => (campus === i ? reset() : focus(i))

  // A phone can show the details with the map scrolled out of view.
  const locate = (i) => {
    choose(i)
    const map = sky.current.parentElement.querySelector('.study-map')
    if (map.getBoundingClientRect().top < 0) {
      map.scrollIntoView({
        block: 'center',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
    }
  }
  const sky = useRef(null)
  useEffect(() => {
    const node = sky.current
    const { dispose } = makeSky(node)
    return dispose
  }, [])
  return (
    <section id="education" aria-labelledby="education-title">
      <canvas className="study-sky" ref={sky} aria-hidden="true" />
      <div className="wrap studies">
        <header className="study-header">
          <div>
            <Label>Academic path</Label>
            <h2 id="education-title">
              Education<span className="end-dot">.</span>
            </h2>
          </div>
          <div className="study-actions">
            <button
              type="button"
              className="study-reset"
              onClick={reset}
              aria-label="Show both campuses"
              aria-pressed={campus === -1}
              title="Show both campuses"
            >
              <Icon kind="globe" size={19} />
              <span>Overview</span>
            </button>
          </div>
        </header>
        <div className="study-scene">
          <Globe campus={campus} onSelect={choose} />
          <div className="study-switch" role="group" aria-label="Select degree">
            {degrees.map(({ type, logo }, i) => (
              <button type="button" key={logo} aria-pressed={visible === i} onClick={() => focus(i)}>
                {i === 0 ? 'NFSU' : 'IIT KGP'} <span>{type}</span>
              </button>
            ))}
          </div>
          {degrees.map((degree, i) => (
            <University
              key={degree.logo}
              degree={degree}
              focus={campus === i}
              show={visible === i}
              onSelect={() => locate(i)}
            />
          ))}
        </div>
        <div className="study-gate">
          <h3>
            GATE <span>qualifications</span>
          </h3>
          <ul>
            {exams.map(([code, year, subject]) => (
              <li key={code + year} title={subject} aria-label={subject + ' ' + year + ' qualified'}>
                <span>
                  <Icon kind="check" size={13} />
                </span>
                {code} {year}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
