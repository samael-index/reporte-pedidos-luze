import Link from 'next/link'
import { AlertTriangle, Banknote, ClipboardList, Flame, PiggyBank, TrendingUp, Wallet } from 'lucide-react'
import { Barra, Encabezado, Estado, Kpi } from '@/components/ui'
import { db, ok } from '@/lib/db'
import { CERA_BAJA, MESES, cantidad, dinero, hoy, margen, porUnidad, suma } from '@/lib/format'

const corto = n => (Math.abs(n) >= 1e6 ? `$${(n / 1e6).toFixed(1).replace('.', ',')}M` : Math.abs(n) >= 1e3 ? `$${Math.round(n / 1e3)}k` : dinero(n))

const ultimosMeses = (n = 6) => {
  const [a, m] = hoy().slice(0, 7).split('-').map(Number)
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(a, m - 1 - (n - 1 - i), 1))
    return d.toISOString().slice(0, 7)
  })
}

export default async function Panel({ searchParams }) {
  const { mes } = await searchParams
  const [todos, stock, usos] = await Promise.all([
    db().from('pedidos_calc').select().order('fecha_entrega', { nullsFirst: false }).then(ok),
    db().from('materiales_stock').select().then(ok),
    db().from('pedido_materiales').select('pedido_id, cantidad, materiales(nombre, unidad, costo_unitario)').then(ok),
  ])

  const mesActual = hoy().slice(0, 7)
  const pedidos = mes ? todos.filter(p => p.fecha_entrada.startsWith(mes)) : todos
  const ids = new Set(pedidos.map(p => p.id))

  const vendido = suma(pedidos, 'total')
  const costo = suma(pedidos, 'costo')
  const ganancia = suma(pedidos, 'ganancia')
  const porCobrar = suma(pedidos, 'saldo')
  const unidades = suma(pedidos, 'unidades')
  const enCurso = pedidos.filter(p => p.estado !== 'entregado').length

  const ceras = stock.filter(m => m.es_cera)
  const comprada = suma(ceras, 'comprado')
  const gastada = suma(ceras, 'usado')
  const disponible = comprada - gastada
  const poca = comprada > 0 && disponible / comprada <= CERA_BAJA

  const gasto = {}
  for (const u of usos.filter(u => ids.has(u.pedido_id))) {
    const g = (gasto[u.materiales.nombre] ||= { nombre: u.materiales.nombre, valor: 0 })
    g.valor += u.cantidad * u.materiales.costo_unitario
  }
  const ranking = Object.values(gasto).sort((a, b) => b.valor - a.valor).slice(0, 5)

  const meses = ultimosMeses().map(m => {
    const del = todos.filter(p => p.fecha_entrada.startsWith(m))
    return { m, ventas: suma(del, 'total'), costos: suma(del, 'costo') }
  })
  const maxMes = Math.max(...meses.flatMap(x => [x.ventas, x.costos]), 1)

  const tabla = [...pedidos].sort((a, b) => (a.estado === 'entregado') - (b.estado === 'entregado')).slice(0, 8)

  return (
    <>
      <Encabezado titulo="Panel" texto="Cómo van tus pedidos, tu cera y tu dinero.">
        <div className="flex gap-2 text-sm">
          {[['Todo', '/'], ['Este mes', `/?mes=${mesActual}`]].map(([t, href]) => {
            const on = (href === '/' && !mes) || (mes && href.endsWith(mes))
            return (
              <Link key={t} href={href} className={`min-h-9 rounded-full border px-4 py-2 text-xs font-semibold transition-colors duration-150 ${on ? 'border-cafe bg-cafe text-crema' : 'border-borde bg-white'}`}>
                {t}
              </Link>
            )
          })}
        </div>
      </Encabezado>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi titulo="Pedidos" valor={pedidos.length} nota={`${enCurso} en curso · ${unidades} unidades`} Icono={ClipboardList} />
        <Kpi titulo="Invertido" valor={dinero(costo)} nota="materiales y otros costos" Icono={PiggyBank} />
        <Kpi titulo="Vendido" valor={dinero(vendido)} nota={`Por cobrar ${dinero(porCobrar)}`} Icono={Wallet} />
        <Kpi titulo="Ganancia" valor={dinero(ganancia)} nota={`Margen ${margen({ total: vendido, ganancia })} %`} Icono={TrendingUp} destacado />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="entrada card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Cera</h2>
            <Flame size={18} strokeWidth={1.75} className="text-terracota" />
          </div>
          {comprada === 0 ? (
            <p className="text-sm text-suave">
              Aún no hay compras de cera. <Link href="/compras" className="font-semibold text-terracota underline">Registra tu inventario</Link> y marca la cera en Inventario para ver cuánto te queda.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div><span className="label">Comprada</span><b className="cifra text-lg">{cantidad(comprada)} g</b></div>
                <div><span className="label">Gastada</span><b className="cifra text-lg">{cantidad(gastada)} g</b></div>
                <div><span className="label">Disponible</span><b className={`cifra text-lg ${disponible < 0 ? 'text-terracota' : ''}`}>{cantidad(disponible)} g</b></div>
              </div>
              <Barra valor={gastada} max={comprada} color={poca ? 'bg-terracota' : 'bg-oliva'} />
              {poca && (
                <p className="flex items-center gap-2 rounded-lg bg-ambar/25 px-3 py-2 text-sm text-[#6B4A0F]">
                  <AlertTriangle size={16} /> Queda poca cera. Pide más antes del próximo pedido.
                </p>
              )}
              {ceras.length > 1 && (
                <ul className="divide-y divide-borde text-sm">
                  {ceras.map(c => (
                    <li key={c.id} className="flex justify-between py-2">
                      <span>{c.nombre}</span>
                      <span className="tabular-nums text-suave">{cantidad(c.disponible)} {c.unidad} disponibles</span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        <div className="entrada card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Ventas y costos</h2>
            <span className="text-xs text-suave">Últimos 6 meses</span>
          </div>
          <div className="flex h-40 items-end gap-3">
            {meses.map(x => (
              <div key={x.m} className="flex h-full flex-1 flex-col justify-end gap-1.5" title={`${x.m}: vendido ${dinero(x.ventas)}, costos ${dinero(x.costos)}`}>
                <div className="flex flex-1 items-end justify-center gap-1">
                  <div className="w-full max-w-5 rounded-t bg-borde" style={{ height: `${(x.costos / maxMes) * 100}%`, minHeight: x.costos ? 3 : 0 }} />
                  <div className="w-full max-w-5 rounded-t bg-terracota" style={{ height: `${(x.ventas / maxMes) * 100}%`, minHeight: x.ventas ? 3 : 0 }} />
                </div>
                <span className="text-center text-[11px] capitalize text-suave">{MESES[Number(x.m.slice(5)) - 1]}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4 text-xs text-suave">
            <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-borde" /> Costos</span>
            <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-terracota" /> Ventas</span>
            <span className="ml-auto tabular-nums">Mejor mes: {corto(Math.max(...meses.map(x => x.ventas)))}</span>
          </div>
        </div>
      </section>

      <section className="entrada card space-y-3 !p-0">
        <div className="flex items-center justify-between px-4 pt-4 sm:px-5 sm:pt-5">
          <h2 className="text-2xl font-semibold">Detalle por pedido</h2>
          <Link href="/pedidos" className="text-sm font-semibold text-terracota">Ver todos</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-borde">
                <th className="th">Cliente</th>
                <th className="th">Estado</th>
                <th className="th text-right">Unid.</th>
                <th className="th text-right">Cera</th>
                <th className="th text-right">Costo</th>
                <th className="th text-right">Ganancia</th>
                <th className="th text-right">Costo/u</th>
                <th className="th text-right">Saldo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {tabla.map(p => {
                const cu = porUnidad(p.costo, p.unidades)
                return (
                  <tr key={p.id} className="transition-colors duration-150 hover:bg-arena/60">
                    <td className="td"><Link href={`/pedidos/${p.id}`} className="font-semibold">{p.cliente}</Link></td>
                    <td className="td"><Estado estado={p.estado} /></td>
                    <td className="td text-right">{p.unidades || '—'}</td>
                    <td className="td text-right">{p.cera_usada > 0 ? `${cantidad(p.cera_usada)} g` : '—'}</td>
                    <td className="td text-right">{dinero(p.costo)}</td>
                    <td className="td text-right font-semibold">{dinero(p.ganancia)}</td>
                    <td className="td text-right">{cu === null ? '—' : dinero(cu)}</td>
                    <td className={`td text-right ${p.saldo > 0 ? 'font-semibold text-terracota' : 'text-suave'}`}>{dinero(p.saldo)}</td>
                  </tr>
                )
              })}
              {!tabla.length && (
                <tr><td colSpan="8" className="td text-center text-suave">No hay pedidos en este periodo.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {!!ranking.length && (
        <section className="entrada card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">En qué se va la plata</h2>
            <Banknote size={18} strokeWidth={1.75} className="text-terracota" />
          </div>
          <ul className="space-y-3">
            {ranking.map(r => (
              <li key={r.nombre} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span>{r.nombre}</span>
                  <b className="cifra">{dinero(r.valor)}</b>
                </div>
                <Barra valor={r.valor} max={ranking[0].valor} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
