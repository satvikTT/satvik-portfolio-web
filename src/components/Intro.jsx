'use client'
import { useState, useRef, useEffect } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useReducedMotion } from './useReducedMotion'
import { Arrow } from './Parts'
import './intro.css'

function Clock() {
  const [time, set] = useState('')
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
    })
    const tick = () => set(fmt.format(new Date()))
    tick()
    const id = setInterval(tick, 15000)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="clock">
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      >
        <circle cx="12" cy="12" r="10" />
        <ellipse cx="12" cy="12" rx="4.6" ry="10" />
        <path d="M2 12h20M4 6.5h16m-16 11h16" />
      </svg>
      India <span>{time} IST</span>
    </span>
  )
}
export default function Intro() {
  const hero = useRef(null),
    video = useRef(null)
  const [playing, setPlaying] = useState(false),
    [muted, setMuted] = useState(true),
    [ended, setEnded] = useState(false),
    [failed, setFailed] = useState(false)
  const reduce = useReducedMotion()
  const manualPause = useRef(false)
  const [caption, setCaption] = useState('')
  useEffect(() => {
    const track = video.current.textTracks[0]
    if (!track) return
    track.mode = 'hidden'
    const update = () => setCaption(track.activeCues?.[0]?.text || '')
    track.addEventListener('cuechange', update)
    return () => track.removeEventListener('cuechange', update)
  }, [])
  const { scrollYProgress: p } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const scale = useTransform(p, [0, 1], [1, 1.14])
  const y = useTransform(p, [0, 1], ['0%', '20%'])
  useEffect(() => {
    const el = video.current
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          el.pause()
          el.muted = true
          setMuted(true)
        } else if (
          !manualPause.current &&
          !matchMedia('(prefers-reduced-motion: reduce)').matches &&
          !el.ended &&
          el.muted
        )
          el.play().catch(() => {})
      },
      { threshold: 0.15 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  function play() {
    manualPause.current = false
    video.current.play().catch(() => {
      if (video.current?.error) setFailed(true)
    })
  }
  function listen() {
    const el = video.current
    if (muted || el.ended || !playing) {
      el.currentTime = 0
      el.muted = false
      setMuted(false)
      setEnded(false)
      play()
    } else {
      el.muted = true
      setMuted(true)
    }
  }
  const audible = !muted && playing
  return (
    <section id="home" ref={hero} aria-label="Introduction">
      <motion.div className="footage" style={reduce ? {} : { scale, y }}>
        <video
          ref={video}
          autoPlay={!reduce}
          playsInline
          muted={muted}
          preload="metadata"
          poster="/images/poster.webp"
          aria-label="Satvik's AI doodle introduction"
          aria-describedby="transcript"
          onPlay={() => {
            setPlaying(true)
            setEnded(false)
          }}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
          onEnded={() => {
            setEnded(true)
            setMuted(true)
          }}
        >
          <source type="video/mp4" src="/avatar.mp4" />
          <source type="video/webm" src="/avatar.webm" />
          <track kind="captions" src="/intro.vtt" srcLang="en" label="English" />
        </video>
      </motion.div>
      <div id="transcript" hidden>
        Satvik Bhagat here. I'm currently pursuing my M.Tech in AI at IIT Kharagpur, with a background
        in computer science and cybersecurity. And I enjoy working on technology, share experiences with
        like-minded people.
      </div>
      <div className="hero-fade" />
      <div className="hero-shell">
        <header className="mast">
          <span className="signature">Satvik Bhagat</span>
          <Clock />
          <a href="/resume.pdf" target="_blank" rel="noopener">
            Resume <Arrow size={16} angle={-45} />
          </a>
        </header>
        <div className="intro-copy">
          <div className="availability">
            <i /> Available for opportunities
          </div>
          <h1>
            <span>Satvik</span> <em>Bhagat</em>
            <b>.</b>
          </h1>
          <p>
            I'm an M.Tech student in <strong>AI at IIT Kharagpur.</strong> I work with local language
            models and build ML tools for cybersecurity.
          </p>
          <div className="intro-actions">
            <a className="pill" href="#projects">
              View projects <Arrow size={18} angle={90} />
            </a>
            <a className="quiet" href="#contact">
              Get in touch <Arrow size={17} angle={-45} />
            </a>
          </div>
        </div>
        {audible && caption && (
          <div className="subtitle" aria-hidden="true">
            {caption}
          </div>
        )}
        <div className="voice">
          {!failed && (
            <>
              <button
                className="sound"
                type="button"
                onClick={listen}
                aria-label={audible ? 'Mute introduction' : 'Play introduction with sound'}
              >
                <span className={'wave ' + (audible ? 'on' : '')} aria-hidden="true">
                  {[6, 14, 21, 11, 18, 8].map((h, i) => (
                    <i key={i} style={{ height: h, animationDelay: -i * 0.17 + 's' }} />
                  ))}
                </span>
                {audible ? 'Sound on' : ended ? 'Replay intro' : 'Sound off'}
              </button>
              <button
                className="toggle"
                onClick={() => {
                  if (playing) {
                    manualPause.current = true
                    video.current.pause()
                  } else play()
                }}
                aria-label={playing ? 'Pause video' : 'Play video'}
              >
                {playing ? (
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                    <rect x="3" y="2" width="3.3" height="12" rx="1" />
                    <rect x="10" y="2" width="3.3" height="12" rx="1" />
                  </svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M3 1v14l11-7z" />
                  </svg>
                )}
              </button>
            </>
          )}
          {failed && (
            <a className="sound" href="/avatar.mp4">
              Play intro ↗
            </a>
          )}
        </div>
        <a href="#projects" className="scroll-note">
          <span>
            <Arrow angle={90} size={16} />
          </span>
          Scroll to explore
        </a>
      </div>
    </section>
  )
}
