import Link from 'next/link'
import { ArrowRight, MessageCircle, Plus } from 'lucide-react'
import BorrarPedido from '@/components/BorrarPedido'
import { Encabezado, Pasos, Plazo } from '@/components/ui'
import { avanzarEstado } from '@/app/actions'
import { db, ok } from '@/lib/db'
import { ESTADOS, SIGUIENTE, dinero, margen, whatsapp } from '@/lib/format'

export default async function Pedidos({ searchParams }) {
  const { estado } = await searchParams
  let consulta = db().from('pedidos_calc').select().order('fecha_entrega', { nullsFirst: false })
  if (estado) consulta = consulta.eq('estado', estado)
  const pedidos = ok(await consulta).sort((a, b) => (a.estado === 'entregado') - (b.estado === 'entregado'))

  return (
    <>
      <Encabezado titulo="Pedidos" texto={`${pedidos.length} ${pedidos.length === 1 ? 'pedido' : 'pedidos'}, los más urgentes primero.`}>
        <Link href="/pedidos/nuevo" className="btn hidden sm:inline-flex"><Plus size={18} /> Nuevo pedido</Link>
      </Encabezado>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 text-xs font-semibold sm:mx-0 sm:px-0">
        {['', ...ESTADOS].map(e => (
          <Link
            key={e}
            href={e ? `/pedidos?estado=${e}` : '/pedidos'}
            className={`flex min-h-10 items-center whitespace-nowrap rounded-full border px-4 capitalize transition-colors duration-150 ${(estado || '') === e ? 'border-cafe bg-cafe text-crema' : 'border-borde bg-white'}`}
          >
            {e || 'Todos'}
          </Link>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {pedidos.map(p => {
          const siguiente = SIGUIENTE[p.estado]
          return (
            <article key={p.id} className="entrada card flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link href={`/pedidos/${p.id}`} className="block truncate font-display text-xl font-semibold">{p.cliente}</Link>
                  <p className="truncate text-sm text-suave">{p.producto || 'Sin producto'}</p>
                </div>
                <Plazo fecha={p.fecha_entrega} estado={p.estado} />
              </div>
              <Pasos estado={p.estado} />
              <div className="grid grid-cols-3 gap-2 border-t border-borde pt-3">
                <div><span className="label">Total</span><b className="cifra text-sm">{dinero(p.total)}</b></div>
                <div><span className="label">Me deben</span><b className={`cifra text-sm ${p.saldo > 0 ? 'text-terracota' : 'text-oliva'}`}>{p.saldo > 0 ? dinero(p.saldo) : 'Pagado'}</b></div>
                <div><span className="label">Ganancia</span><b className="cifra block text-sm">{dinero(p.ganancia)}</b><small className="text-xs text-suave">margen {margen(p)} %</small></div>
              </div>
              <div className="flex gap-2">
                <Link href={`/pedidos/${p.id}`} className="btn-claro flex-1">Abrir</Link>
                {siguiente && (
                  <form action={avanzarEstado.bind(null, p.id, siguiente)} className="flex flex-[1.4]">
                    <button className="btn w-full whitespace-nowrap capitalize">{siguiente} <ArrowRight size={16} /></button>
                  </form>
                )}
                {p.telefono && (
                  <a href={whatsapp(p.telefono)} target="_blank" rel="noreferrer" aria-label={`WhatsApp a ${p.cliente}`} className="btn-claro px-3">
                    <MessageCircle size={18} strokeWidth={1.75} />
                  </a>
                )}
                <BorrarPedido id={p.id} cliente={p.cliente} />
              </div>
            </article>
          )
        })}
      </div>
      {!pedidos.length && <p className="card text-center text-sm text-suave">No hay pedidos con este filtro.</p>}
    </>
  )
}
