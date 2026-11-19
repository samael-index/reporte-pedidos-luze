import { Cormorant, Montserrat } from 'next/font/google'
import './globals.css'

const cormorant = Cormorant({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-cormorant' })
const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-montserrat' })

export const metadata = { title: 'Velas Luze · Pedidos' }
export const viewport = { width: 'device-width', initialScale: 1 }
export const dynamic = 'force-dynamic'

export default function Layout({ children }) {
  return (
    <html lang="es" className={`${cormorant.variable} ${montserrat.variable}`}>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  )
}
