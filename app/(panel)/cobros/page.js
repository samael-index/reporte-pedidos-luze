import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { Encabezado, Estado, Kpi } from '@/components/ui'
import { db, ok } from '@/lib/db'
import { dinero, fecha, suma, whatsapp } from '@/lib/format'

export default async function Cobros() {
  const pedidos = ok(await db().from('pedidos_calc').select().gt('saldo', 0).order('fecha_entrega', { nullsFirst: false }))

  return (
    <>
      <Encabezado titulo="Por cobrar" texto="Pedidos con saldo pendiente, los más próximos primero." />
      <div className="grid grid-cols-2 gap-3">
        <Kpi titulo="Total por cobrar" valor={dinero(suma(pedidos, 'saldo'))} destacado />
        <Kpi titulo="Pedidos con saldo" valor={pedidos.length} />
      </div>
      <section className="entrada card !p-0">
        <ul className="divide-y divide-borde">
          {pedidos.map(p => (
            <li key={p.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
              <div className="min-w-0 flex-1">
                <Link href={`/pedidos/${p.id}`} className="block truncate font-semibold">{p.cliente}</Link>
                <p className="flex flex-wrap items-center gap-2 text-xs text-suave"><Estado estado={p.estado} /> Entrega {fecha(p.fecha_entrega)}</p>
              </div>
              <div className="text-right">
                <b className="cifra text-terracota">{dinero(p.saldo)}</b>
                <p className="text-xs text-suave">de {dinero(p.total)}</p>
              </div>
              {p.telefono && (
                <a href={whatsapp(p.telefono)} target="_blank" rel="noreferrer" aria-label={`WhatsApp a ${p.cliente}`} className="btn-claro px-3">
                  <MessageCircle size={18} strokeWidth={1.75} />
                </a>
              )}
            </li>
          ))}
          {!pedidos.length && <li className="px-4 py-8 text-center text-sm text-suave">No tienes saldos pendientes.</li>}
        </ul>
      </section>
    </>
  )
}
