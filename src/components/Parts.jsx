export function Arrow({ angle = 0, size = 20 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      style={{ transform: 'rotate(' + angle + 'deg)' }}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      viewBox="0 0 24 24"
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  )
}
export function Label({ children }) {
  return <div className="section-label">{children}</div>
}
