import { X } from 'lucide-react'
import { borrarCompra, guardarCompra } from '@/app/actions'
import { Encabezado } from '@/components/ui'
import { db, ok } from '@/lib/db'
import { cantidad, dinero, fecha, hoy } from '@/lib/format'

export default async function Compras() {
  const [materiales, compras] = await Promise.all([
    db().from('materiales').select().order('nombre').then(ok),
    db().from('compras').select('id, cantidad, costo_total, fecha, nota, materiales(nombre, unidad)').order('fecha', { ascending: false }).order('id', { ascending: false }).then(ok),
  ])

  return (
    <>
      <Encabezado titulo="Compras" texto="Cada compra suma al inventario. Si ya tenías material, regístralo aquí con costo $0 como inventario inicial." />

      <form action={guardarCompra} className="entrada card grid grid-cols-2 gap-x-3 gap-y-4 bg-arena">
        <label className="label col-span-2">Material
          <select name="material_id" required className="input mt-1 text-cafe">
            <option value="">Elegir…</option>
            {materiales.map(m => <option key={m.id} value={m.id}>{m.nombre} ({m.unidad})</option>)}
          </select>
        </label>
        <label className="label">Cantidad
          <input name="cantidad" type="number" step="any" min="0" inputMode="decimal" required className="input mt-1 text-cafe" />
        </label>
        <label className="label">Costo total
          <input name="costo_total" type="number" inputMode="numeric" min="0" defaultValue="0" className="input mt-1 text-cafe" />
        </label>
        <label className="label">Fecha
          <input name="fecha" type="date" defaultValue={hoy()} required className="input mt-1 text-cafe" />
        </label>
        <label className="label">Nota
          <input name="nota" placeholder="Proveedor, lote…" className="input mt-1 text-cafe" />
        </label>
        <label className="col-span-2 flex min-h-11 cursor-pointer items-center gap-2 text-sm">
          <input name="actualizar" type="checkbox" className="size-5 accent-terracota" /> Actualizar el costo por unidad del material con esta compra
        </label>
        <button className="btn col-span-2">Registrar compra</button>
      </form>

      <section className="entrada card !p-0">
        <h2 className="px-4 pt-4 text-2xl font-semibold sm:px-5 sm:pt-5">Historial</h2>
        <ul className="divide-y divide-borde">
          {compras.map(c => (
            <li key={c.id} className="flex items-center gap-3 px-4 py-3 text-sm sm:px-5">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{c.materiales.nombre}</p>
                <p className="truncate text-xs text-suave">{fecha(c.fecha)}{c.nota ? ` · ${c.nota}` : ''}</p>
              </div>
              <span className="tabular-nums text-suave">{cantidad(c.cantidad)} {c.materiales.unidad}</span>
              <b className="cifra w-24 text-right">{dinero(c.costo_total)}</b>
              <form action={borrarCompra.bind(null, c.id)}>
                <button aria-label="Quitar compra" className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-suave transition-colors duration-150 hover:text-terracota"><X size={16} /></button>
              </form>
            </li>
          ))}
          {!compras.length && <li className="px-4 py-6 text-center text-sm text-suave sm:px-5">Aún no registraste compras.</li>}
        </ul>
      </section>
    </>
  )
}
