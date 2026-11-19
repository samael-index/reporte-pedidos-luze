import Nav from '@/components/Nav'
import { salir } from '@/app/actions'

export default function PanelLayout({ children }) {
  return (
    <>
      <Nav salir={salir} />
      <main className="px-4 py-6 sm:px-6 lg:ml-64 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-5xl space-y-6">{children}</div>
      </main>
    </>
  )
}
