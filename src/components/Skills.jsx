'use client'

import { useState } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import icons from './skillIcons'
import './skills.css'

// [Label, icon, background, foreground, application]
const groups = [
  {
    name: 'AI & data',
    items: [
      [
        'Python',
        'python',
        '#2565aa',
        '#ffe479',
        'Machine learning, security automation and Flask applications.',
      ],
      [
        'Ollama',
        'ollama',
        '#f5f4f0',
        '#101114',
        'Running language models locally for research and security projects.',
      ],
      [
        'Llama 3.2',
        'meta',
        '#0c254b',
        '#58aaff',
        'Local inference for the LLM vulnerability assessment project.',
      ],
      [
        'SHAP',
        'shap',
        '#371934',
        '#ff78b5',
        'Explaining which network features influence an intrusion alert.',
      ],
      [
        'LIME',
        'lime',
        '#183928',
        '#a8f575',
        'Explaining individual predictions from the intrusion detection model.',
      ],
      ['SQL', 'sql', '#17416a', '#89dcff', 'Relational databases and structured queries.'],
    ],
  },
  {
    name: 'Development',
    items: [
      ['C', 'c', '#405695', '#fff', 'Systems programming and core computer science.'],
      ['C++', 'cplusplus', '#155c9f', '#fff', 'Data structures and algorithms.'],
      [
        'JavaScript',
        'javascript',
        '#f7d740',
        '#171613',
        'Interactive web interfaces and browser events.',
      ],
      ['Flask', 'flask', '#28272b', '#fafafa', 'Python web applications for the local LLM scanner.'],
      ['HTML', 'html5', '#e44b21', '#fff', 'Page structure and semantic markup.'],
      ['CSS', 'css', '#6334ab', '#fff', 'Responsive layouts, transitions and styling.'],
      ['React', 'react', '#112e3b', '#69e0ff', 'Reusable components in this portfolio.'],
      ['Next.js', 'nextdotjs', '#141416', '#fff', 'The framework behind this portfolio.'],
      [
        'Tailwind CSS',
        'tailwindcss',
        '#11293a',
        '#46d7fb',
        'Utility classes for responsive interfaces.',
      ],
    ],
  },
  {
    name: 'Systems',
    items: [
      ['Git', 'git', '#e74c30', '#fff', 'Source control and project history.'],
      ['GitHub', 'github', '#26262c', '#fff', 'Hosting project code and documentation.'],
      ['Linux', 'linux', '#22222a', '#ffdb61', 'Lab environments and SSH log analysis.'],
      ['Bash', 'gnubash', '#142d2a', '#6eebbe', 'Shell scripting in Linux environments.'],
      ['PowerShell', 'ps', '#225fb0', '#fff', 'Windows administration and task automation.'],
    ],
  },
  {
    name: 'Security',
    items: [
      [
        'Splunk',
        'splunk',
        '#15382b',
        '#8bed84',
        'SIEM dashboards and detections for port scans and SSH login failures.',
      ],
      ['Wireshark', 'wireshark', '#176a9b', '#fff', 'Packet inspection and network forensics.'],
      ['Kali Linux', 'kalilinux', '#192945', '#a1c7ff', 'Controlled network security labs.'],
      [
        'Burp Suite',
        'burpsuite',
        '#e96320',
        '#fff',
        'Web application testing and HTTP traffic inspection.',
      ],
    ],
  },
]

const all = groups.flatMap((group) => group.items)
function Mark({ id }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {icons[id] && <path d={icons[id]} />}
      {id === 'sql' && (
        <g fill="none" stroke="currentColor" strokeWidth="1.8">
          <ellipse cx="12" cy="5" rx="9" ry="3.4" />
          <path d="M3 5v14a9 3.4 0 0 0 18 0V5M3 12a9 3.4 0 0 0 18 0" />
        </g>
      )}
      {id === 'ps' && <path d="m5 4 10 8-10 8-2-2 8-6-8-6zm8 14h9v2h-9z" />}
      {id === 'shap' && (
        <g>
          <path d="M1 3h13l3 2-3 2H1zm0 7h8l3 2-3 2H1zm0 7h5l3 2-3 2H1z" />
          <path fill="#62baff" d="M23 3h-5l3 2-3 2h5zm0 7H13l3 2-3 2h10zm0 7H10l3 2-3 2h13z" />
        </g>
      )}
      {id === 'lime' && (
        <g stroke="currentColor" strokeWidth="1.7" fill="none">
          <circle cx="12" cy="12" r="10" />
          {[0, 45, 90, 135].map((a) => (
            <path key={a} transform={'rotate(' + a + ' 12 12)'} d="M4 12h16" />
          ))}
        </g>
      )}
    </svg>
  )
}

export default function SkillsSection() {
  const [selected, setSelected] = useState(null)
  const [preview, setPreview] = useState(null)
  const current = preview || selected
  return (
    <MotionConfig reducedMotion="user">
      <section id="skills" className="section wrap" aria-labelledby="skills-title">
        <h2 id="skills-title">
          Skills<span className="end-dot">.</span>
        </h2>
        <div className="tools" role="group" aria-label="Tools" onMouseLeave={() => setPreview(null)}>
          {all.map((item, i) => {
            const [label, id, bg, fg] = item
            return (
              <motion.button
                type="button"
                key={id}
                aria-label={label}
                aria-pressed={selected === item}
                style={{ '--tile': bg, '--ink': fg }}
                data-active={current === item}
                initial={{ y: 10 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.38, delay: i * 0.025 }}
                onMouseEnter={() => setPreview(item)}
                onFocus={() => setPreview(item)}
                onBlur={() => setPreview(null)}
                onClick={() => {
                  setSelected(selected === item ? null : item)
                  setPreview(null)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSelected(null)
                    setPreview(null)
                  }
                }}
              >
                <Mark id={id} />
              </motion.button>
            )
          })}
        </div>
        <div className="tool-caption" aria-live="polite" aria-atomic="true">
          {current && (
            <p key={current[0]}>
              <strong>{current[0]}</strong>
              {current[4]}
            </p>
          )}
        </div>
      </section>
    </MotionConfig>
  )
}
