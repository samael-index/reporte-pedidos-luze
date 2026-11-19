'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Banknote, CalendarRange, ClipboardList, LayoutDashboard, LogOut, Menu, Package, Plus, ShoppingCart, X } from 'lucide-react'

const GRUPOS = [
  { titulo: 'Principal', items: [['/', 'Panel', LayoutDashboard], ['/pedidos', 'Pedidos', ClipboardList]] },
  { titulo: 'Producción', items: [['/materiales', 'Inventario', Package], ['/compras', 'Compras', ShoppingCart]] },
  { titulo: 'Dinero', items: [['/cobros', 'Por cobrar', Banknote], ['/resumen', 'Resumen', CalendarRange]] },
]

const activo = (ruta, href) => (href === '/' ? ruta === '/' : ruta.startsWith(href))

export default function Nav({ salir }) {
  const ruta = usePathname()
  const [abierto, setAbierto] = useState(false)

  useEffect(() => setAbierto(false), [ruta])

  useEffect(() => {
    const tecla = e => e.key === 'Escape' && setAbierto(false)
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [])

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-borde bg-crema/90 px-4 py-2 backdrop-blur lg:hidden">
        <button onClick={() => setAbierto(true)} aria-label="Abrir menú" className="-ml-2 flex size-11 items-center justify-center rounded-lg active:scale-95">
          <Menu size={22} strokeWidth={1.75} />
        </button>
        <Link href="/" className="font-display text-2xl font-semibold">
          Velas <i className="text-terracota">Luze</i>
        </Link>
        <Link href="/pedidos/nuevo" aria-label="Nuevo pedido" className="ml-auto flex size-11 items-center justify-center rounded-lg bg-terracota text-white active:scale-95">
          <Plus size={22} strokeWidth={2} />
        </Link>
      </header>

      <div
        onClick={() => setAbierto(false)}
        className={`fixed inset-0 z-40 bg-cafe/50 transition-opacity duration-200 lg:hidden ${abierto ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-cafe text-crema transition-transform duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none lg:translate-x-0 ${abierto ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between px-6 pb-5 pt-7">
          <Link href="/" className="font-display text-3xl font-semibold leading-none">
            Velas <i className="text-ambar">Luze</i>
            <span className="mt-1.5 block text-[10px] font-medium not-italic uppercase tracking-[0.3em] text-crema/50">Pedidos</span>
          </Link>
          <button onClick={() => setAbierto(false)} aria-label="Cerrar menú" className="flex size-10 items-center justify-center rounded-lg text-crema/70 lg:hidden">
            <X size={20} />
          </button>
        </div>

        <div className="px-4 pb-2">
          <Link href="/pedidos/nuevo" className="btn w-full">
            <Plus size={18} strokeWidth={2} /> Nuevo pedido
          </Link>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
          {GRUPOS.map(g => (
            <div key={g.titulo}>
              <p className="px-3 pb-2 text-[10px] font-medium uppercase tracking-[0.25em] text-crema/40">{g.titulo}</p>
              <ul className="space-y-0.5">
                {g.items.map(([href, nombre, Icono]) => {
                  const on = activo(ruta, href)
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={on ? 'page' : undefined}
                        className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors duration-150 ${on ? 'bg-crema font-semibold text-cafe' : 'text-crema/75 hover:bg-crema/10 hover:text-crema'}`}
                      >
                        <Icono size={18} strokeWidth={1.75} />
                        {nombre}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <form action={salir} className="border-t border-crema/10 p-4">
          <button className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-sm text-crema/60 transition-colors duration-150 hover:bg-crema/10 hover:text-crema">
            <LogOut size={18} strokeWidth={1.75} /> Salir
          </button>
        </form>
      </aside>
    </>
  )
}
