import Link from 'next/link'
import { AlertTriangle, Banknote, CalendarClock, ClipboardList, Flame, PiggyBank, ShoppingCart, TrendingUp, Wallet } from 'lucide-react'
import { Barra, Encabezado, Kpi, Plazo } from '@/components/ui'
import { db, ok } from '@/lib/db'
import { CERA_BAJA, MARGEN_BAJO, MESES, cantidad, diasPara, dinero, hoy, margen, porUnidad, suma } from '@/lib/format'

const corto = n => (Math.abs(n) >= 1e6 ? `$${(n / 1e6).toFixed(1).replace('.', ',')}M` : Math.abs(n) >= 1e3 ? `$${Math.round(n / 1e3)}k` : dinero(n))

const ultimosMeses = (n = 6) => {
  const [a, m] = hoy().slice(0, 7).split('-').map(Number)
  return Array.from({ length: n }, (_, i) => new Date(Date.UTC(a, m - 1 - (n - 1 - i), 1)).toISOString().slice(0, 7))
}

const recuperado = p => (p.total > 0 ? p.costo * Math.min(1, p.abonado / p.total) : 0)

export default async function Panel({ searchParams }) {
  const { mes } = await searchParams
  const [todos, stock, usos, compras] = await Promise.all([
    db().from('pedidos_calc').select().order('fecha_entrega', { nullsFirst: false }).then(ok),
    db().from('materiales_stock').select().then(ok),
    db().from('pedido_materiales').select('pedido_id, cantidad, materiales(nombre, unidad, costo_unitario)').then(ok),
    db().from('compras').select('costo_total, fecha').then(ok),
  ])

  const mesActual = hoy().slice(0, 7)
  const pedidos = mes ? todos.filter(p => p.fecha_entrada.startsWith(mes)) : todos
  const ids = new Set(pedidos.map(p => p.id))
  const activos = todos.filter(p => p.estado !== 'entregado')

  const vendido = suma(pedidos, 'total')
  const costo = suma(pedidos, 'costo')
  const ganancia = suma(pedidos, 'ganancia')
  const unidades = suma(pedidos, 'unidades')
  const enCurso = pedidos.filter(p => p.estado !== 'entregado').length

  const cobrado = suma(pedidos, 'abonado')
  const paraReinvertir = pedidos.reduce((t, p) => t + recuperado(p), 0)
  const gananciaCobrada = cobrado - paraReinvertir
  const comprasPeriodo = compras.filter(c => !mes || c.fecha.startsWith(mes))
  const reinvertido = suma(comprasPeriodo, 'costo_total') + suma(pedidos, 'gastos_extra')
  const faltaReinvertir = paraReinvertir - reinvertido

  const faltantes = compras.length
    ? stock.filter(m => m.disponible < 0).map(m => ({ nombre: m.nombre, unidad: m.unidad, falta: -m.disponible, valor: -m.disponible * m.costo_unitario }))
    : []
  const porComprar = suma(faltantes, 'valor')

  const deudores = todos.filter(p => p.saldo > 0).sort((a, b) => b.saldo - a.saldo)
  const totalDeben = suma(deudores, 'saldo')
  const entregas = activos.filter(p => p.fecha_entrega).sort((a, b) => a.fecha_entrega.localeCompare(b.fecha_entrega)).slice(0, 5)

  const alertas = [
    ['Entregas vencidas', activos.filter(p => p.fecha_entrega && diasPara(p.fecha_entrega) < 0)],
    ['Producen sin abono: ya gastaste en insumos y no te han pagado nada', activos.filter(p => p.costo > 0 && p.abonado === 0)],
    [`Margen bajo (menos de ${MARGEN_BAJO} %) o con pérdida`, activos.filter(p => p.total > 0 && margen(p) < MARGEN_BAJO)],
  ].filter(([, l]) => l.length)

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
        <Kpi titulo="Invertido" valor={dinero(costo)} nota="insumos y gastos" Icono={PiggyBank} />
        <Kpi titulo="Vendido" valor={dinero(vendido)} nota={`Cobrado ${dinero(cobrado)}`} Icono={Wallet} />
        <Kpi titulo="Ganancia" valor={dinero(ganancia)} nota={`Margen ${margen({ total: vendido, ganancia })} %`} Icono={TrendingUp} destacado />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="entrada card space-y-4 border-terracota/40 bg-arena">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Me deben</h2>
            <Banknote size={18} strokeWidth={1.75} className="text-terracota" />
          </div>
          <b className="cifra block text-4xl text-terracota">{dinero(totalDeben)}</b>
          <ul className="divide-y divide-borde/70">
            {deudores.slice(0, 5).map(p => (
              <li key={p.id} className="flex items-center gap-3 py-2.5 text-sm">
                <Link href={`/pedidos/${p.id}`} className="min-w-0 flex-1 truncate font-semibold">{p.cliente}</Link>
                <b className="cifra">{dinero(p.saldo)}</b>
              </li>
            ))}
            {!deudores.length && <li className="py-2 text-sm text-suave">Nadie te debe nada.</li>}
          </ul>
          {deudores.length > 5 && <Link href="/cobros" className="text-sm font-semibold text-terracota">Ver los {deudores.length} saldos</Link>}
        </div>

        <div className="entrada card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Para cuándo es</h2>
            <CalendarClock size={18} strokeWidth={1.75} className="text-terracota" />
          </div>
          <ul className="divide-y divide-borde">
            {entregas.map(p => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 text-sm">
                <Link href={`/pedidos/${p.id}`} className="min-w-0 flex-1 truncate font-semibold">{p.cliente}<span className="font-normal capitalize text-suave"> · {p.estado}</span></Link>
                <Plazo fecha={p.fecha_entrega} estado={p.estado} />
              </li>
            ))}
            {!entregas.length && <li className="py-2 text-sm text-suave">No hay entregas con fecha.</li>}
          </ul>
        </div>
      </section>

      <section className="entrada card space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Tu plata</h2>
          <ShoppingCart size={18} strokeWidth={1.75} className="text-terracota" />
        </div>
        <p className="text-sm text-suave">De lo que ya te pagaron, una parte devuelve lo que costó producir (es para volver a comprar insumos) y el resto es ganancia.</p>
        <div className="space-y-2">
          <div className="flex h-3 overflow-hidden rounded-full bg-arena">
            <div className="bg-terracota" style={{ width: `${cobrado > 0 ? (paraReinvertir / cobrado) * 100 : 0}%` }} />
            <div className="bg-oliva" style={{ width: `${cobrado > 0 ? (gananciaCobrada / cobrado) * 100 : 0}%` }} />
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-suave">
            <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-terracota" /> Para reinvertir</span>
            <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-oliva" /> Ganancia cobrada</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div><span className="label">Cobrado</span><b className="cifra text-xl">{dinero(cobrado)}</b></div>
          <div><span className="label">Para reinvertir</span><b className="cifra text-xl">{dinero(paraReinvertir)}</b></div>
          <div><span className="label">Ganancia cobrada</span><b className="cifra text-xl text-oliva">{dinero(gananciaCobrada)}</b></div>
          <div><span className="label">Ganancia por cobrar</span><b className="cifra text-xl">{dinero(ganancia - gananciaCobrada)}</b></div>
        </div>
        <div className="grid gap-3 border-t border-borde pt-4 sm:grid-cols-2">
          <div className="rounded-lg bg-arena p-3 text-sm">
            <span className="label">Ya reinvertido (compras y gastos)</span>
            <b className="cifra text-lg">{dinero(reinvertido)}</b>
            <p className={`mt-1 text-xs ${faltaReinvertir > 0 ? 'font-semibold text-terracota' : 'text-suave'}`}>
              {faltaReinvertir > 0 ? `Aún te faltan ${dinero(faltaReinvertir)} por reinvertir. No los uses en otra cosa.` : `Ya repusiste lo que costó producir. Lo de más (${dinero(-faltaReinvertir)}) salió de tu ganancia.`}
            </p>
          </div>
          <div className="rounded-lg bg-arena p-3 text-sm">
            <span className="label">Por comprar para tus pedidos</span>
            <b className="cifra text-lg">{compras.length ? dinero(porComprar) : '—'}</b>
            <p className="mt-1 text-xs text-suave">
              {!compras.length ? 'Registra tu stock en Insumos para ver qué te falta.' : faltantes.length ? faltantes.map(f => `${f.nombre}: ${cantidad(f.falta)} ${f.unidad}`).join(' · ') : 'Tu stock cubre todos los pedidos.'}
            </p>
          </div>
        </div>
      </section>

      {!!alertas.length && (
        <section className="entrada card space-y-3 border-[#B3261E]/30">
          <h2 className="flex items-center gap-2 text-2xl font-semibold"><AlertTriangle size={20} className="text-[#B3261E]" /> Ojo con esto</h2>
          {alertas.map(([titulo, lista]) => (
            <div key={titulo} className="text-sm">
              <p className="font-semibold">{titulo}</p>
              <p className="mt-0.5 flex flex-wrap gap-x-3 text-suave">
                {lista.map(p => <Link key={p.id} href={`/pedidos/${p.id}`} className="underline decoration-borde underline-offset-2">{p.cliente}</Link>)}
              </p>
            </div>
          ))}
        </section>
      )}

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="entrada card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Cera</h2>
            <Flame size={18} strokeWidth={1.75} className="text-terracota" />
          </div>
          {comprada === 0 ? (
            <p className="text-sm text-suave">
              Aún no hay stock de cera. <Link href="/materiales" className="font-semibold text-terracota underline">Agrégalo en Insumos</Link> para ver cuánto te queda.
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
                <th className="th text-right">Unid.</th>
                <th className="th text-right">Cera</th>
                <th className="th text-right">Costo</th>
                <th className="th text-right">Ganancia</th>
                <th className="th text-right">Costo/u</th>
                <th className="th text-right">Me deben</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {tabla.map(p => {
                const cu = porUnidad(p.costo, p.unidades)
                return (
                  <tr key={p.id} className="transition-colors duration-150 hover:bg-arena/60">
                    <td className="td"><Link href={`/pedidos/${p.id}`} className="font-semibold">{p.cliente}</Link></td>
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
                <tr><td colSpan="7" className="td text-center text-suave">No hay pedidos en este periodo.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {!!ranking.length && (
        <section className="entrada card space-y-4">
          <h2 className="text-2xl font-semibold">En qué se va la plata</h2>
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
