import './globals.css'
import './scroll.css'
export const metadata = {
  title: 'Satvik Bhagat — AI & Machine Learning',
  description:
    'Satvik Bhagat, M.Tech in AI at IIT Kharagpur. Selected work in local language models, interpretable machine learning and cybersecurity.',
  authors: [{ name: 'Satvik Bhagat' }],
  openGraph: {
    title: 'Satvik Bhagat — Selected work',
    description: 'AI, machine learning and cybersecurity.',
    type: 'website',
  },
}
export const viewport = { themeColor: '#0b0b0b' }
export default function Layout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/fonts/manrope.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/italic.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
