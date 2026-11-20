import Link from 'next/link'
import { ArrowLeft, MessageCircle, X } from 'lucide-react'
import PedidoForm from '@/components/PedidoForm'
import MaterialPicker from '@/components/MaterialPicker'
import BorrarPedido from '@/components/BorrarPedido'
import { Estado, Kpi, Pasos, Plazo } from '@/components/ui'
import { agregarAbono, agregarGasto, agregarMaterial, quitarAbono, quitarGasto, quitarMaterial } from '@/app/actions'
import { db, ok } from '@/lib/db'
import { cantidad, dinero, fecha, hoy, margen, porUnidad, whatsapp } from '@/lib/format'

export default async function Pedido({ params }) {
  const { id } = await params
  const [pedido, usados, abonos, materiales, gastos] = await Promise.all([
    db().from('pedidos_calc').select().eq('id', id).single().then(ok),
    db().from('pedido_materiales').select('id, cantidad, materiales(nombre, unidad, costo_unitario, es_cera)').eq('pedido_id', id).order('id').then(ok),
    db().from('abonos').select().eq('pedido_id', id).order('fecha').then(ok),
    db().from('materiales_stock').select().order('nombre').then(ok),
    db().from('gastos').select().eq('pedido_id', id).order('id').then(ok),
  ])

  const precioU = porUnidad(pedido.total, pedido.unidades)
  const costoU = porUnidad(pedido.costo, pedido.unidades)
  const gananciaU = porUnidad(pedido.ganancia, pedido.unidades)
  const equilibrio = precioU > 0 ? Math.ceil(pedido.costo / precioU) : null

  return (
    <>
      <Link href="/pedidos" className="entrada -mb-2 inline-flex items-center gap-1.5 text-sm text-suave">
        <ArrowLeft size={16} /> Pedidos
      </Link>

      <div className="entrada flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="titulo">{pedido.cliente}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Estado estado={pedido.estado} />
            <Plazo fecha={pedido.fecha_entrega} estado={pedido.estado} />
          </div>
        </div>
        {pedido.telefono && (
          <a href={whatsapp(pedido.telefono)} target="_blank" rel="noreferrer" className="btn-claro">
            <MessageCircle size={18} strokeWidth={1.75} /> WhatsApp
          </a>
        )}
      </div>

      <div className="entrada card"><Pasos estado={pedido.estado} /></div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi titulo="Costo total" valor={dinero(pedido.costo)} nota={`Insumos ${dinero(pedido.costo_materiales)} · gastos ${dinero(pedido.gastos_extra)}`} />
        <Kpi titulo="Ganancia" valor={dinero(pedido.ganancia)} nota={`Margen ${margen(pedido)} %`} destacado />
        <Kpi titulo="Cera usada" valor={pedido.cera_usada > 0 ? `${cantidad(pedido.cera_usada)} g` : '—'} nota={pedido.unidades > 0 && pedido.cera_usada > 0 ? `${cantidad(pedido.cera_usada / pedido.unidades)} g por unidad` : 'Marca la cera en Insumos'} />
        <Kpi titulo="Unidades" valor={pedido.unidades || '—'} nota={equilibrio ? `Equilibrio: ${equilibrio} unidades` : 'Indica las unidades'} />
        {costoU !== null && (
          <>
            <Kpi titulo="Costo por unidad" valor={dinero(costoU)} />
            <Kpi titulo="Precio por unidad" valor={dinero(precioU)} />
            <Kpi titulo="Ganancia por unidad" valor={dinero(gananciaU)} />
          </>
        )}
      </section>

      <PedidoForm pedido={pedido} />

      <section className="entrada card space-y-4">
        <h2 className="text-2xl font-semibold">Insumos usados</h2>
        <ul className="divide-y divide-borde">
          {usados.map(u => (
            <li key={u.id} className="flex items-center gap-2 py-2.5 text-sm">
              <span className="flex-1">{u.materiales.nombre}</span>
              <span className="tabular-nums text-suave">{cantidad(u.cantidad)} {u.materiales.unidad}</span>
              <span className="cifra w-24 text-right">{dinero(u.cantidad * u.materiales.costo_unitario)}</span>
              <form action={quitarMaterial.bind(null, u.id)}>
                <button aria-label="Quitar material" className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-suave transition-colors duration-150 hover:text-terracota"><X size={16} /></button>
              </form>
            </li>
          ))}
          {!usados.length && <li className="py-2 text-sm text-suave">Aún no hay insumos en este pedido.</li>}
        </ul>
        <MaterialPicker materiales={materiales} action={agregarMaterial.bind(null, pedido.id)} />
      </section>

      <section className="entrada card space-y-4">
        <h2 className="text-2xl font-semibold">Otros gastos del pedido</h2>
        <ul className="divide-y divide-borde">
          {gastos.map(g => (
            <li key={g.id} className="flex items-center gap-2 py-2.5 text-sm">
              <span className="flex-1">{g.nombre}</span>
              <span className="cifra">{dinero(g.valor)}</span>
              <form action={quitarGasto.bind(null, g.id)}>
                <button aria-label="Quitar gasto" className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-suave transition-colors duration-150 hover:text-terracota"><X size={16} /></button>
              </form>
            </li>
          ))}
          {!gastos.length && <li className="py-2 text-sm text-suave">Empaque, envío, mano de obra… lo que gastes en este pedido y no sea insumo.</li>}
        </ul>
        <form action={agregarGasto.bind(null, pedido.id)} className="flex flex-wrap gap-2">
          <input name="nombre" placeholder="Qué fue" required className="input flex-1 basis-40" />
          <input name="valor" type="number" inputMode="numeric" min="0" placeholder="Valor" required className="input w-32" />
          <button className="btn">Agregar</button>
        </form>
      </section>

      <section className="entrada card space-y-4">
        <h2 className="text-2xl font-semibold">Abonos</h2>
        <ul className="divide-y divide-borde">
          {abonos.map(a => (
            <li key={a.id} className="flex items-center gap-2 py-2.5 text-sm">
              <span className="flex-1">{fecha(a.fecha)}</span>
              <span className="cifra">{dinero(a.valor)}</span>
              <form action={quitarAbono.bind(null, a.id)}>
                <button aria-label="Quitar abono" className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-suave transition-colors duration-150 hover:text-terracota"><X size={16} /></button>
              </form>
            </li>
          ))}
          {!abonos.length && <li className="py-2 text-sm text-suave">Sin abonos todavía.</li>}
        </ul>
        <form action={agregarAbono.bind(null, pedido.id)} className="flex flex-wrap gap-2">
          <input name="valor" type="number" inputMode="numeric" placeholder="Valor" required className="input flex-1 basis-28" />
          <input name="fecha" type="date" defaultValue={hoy()} required className="input flex-1 basis-36" />
          <button className="btn">Agregar</button>
        </form>
        <div className="grid grid-cols-3 gap-2 border-t border-borde pt-4">
          <div><span className="label">Total</span><b className="cifra">{dinero(pedido.total)}</b></div>
          <div><span className="label">Abonado</span><b className="cifra">{dinero(pedido.abonado)}</b></div>
          <div><span className="label">Saldo</span><b className={`cifra ${pedido.saldo > 0 ? 'text-terracota' : ''}`}>{dinero(pedido.saldo)}</b></div>
        </div>
      </section>

      <BorrarPedido id={pedido.id} cliente={pedido.cliente} texto="Eliminar pedido" />
    </>
  )
}
