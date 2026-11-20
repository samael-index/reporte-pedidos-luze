import { Pencil, Plus, Trash2 } from 'lucide-react'
import { borrarMaterial, guardarCompra, guardarMaterial } from '@/app/actions'
import { Barra, Encabezado } from '@/components/ui'
import { db, ok } from '@/lib/db'
import { CERA_BAJA, UNIDADES, cantidad, dinero, hoy } from '@/lib/format'

function Tarjeta({ m }) {
  const poco = m.comprado > 0 && m.disponible / m.comprado <= CERA_BAJA
  return (
    <article className="entrada card space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold leading-tight">{m.nombre}</h2>
          <p className="text-xs text-suave">{dinero(m.costo_unitario)} por {m.unidad}</p>
        </div>
        <div className="text-right">
          <span className="label">Te queda</span>
          <b className={`cifra text-2xl ${m.disponible < 0 ? 'text-[#B3261E]' : poco ? 'text-terracota' : ''}`}>{cantidad(m.disponible)} <small className="text-sm font-medium text-suave">{m.unidad}</small></b>
        </div>
      </div>
      {m.comprado > 0 && <Barra valor={m.usado} max={m.comprado} color={poco || m.disponible < 0 ? 'bg-terracota' : 'bg-oliva'} />}
      <div className="grid grid-cols-3 gap-2 text-sm">
        <div><span className="label">Comprado</span><b className="cifra">{cantidad(m.comprado)}</b></div>
        <div><span className="label">Usado</span><b className="cifra">{cantidad(m.usado)}</b></div>
        <div><span className="label">Vale lo que queda</span><b className="cifra">{dinero(Math.max(0, m.disponible) * m.costo_unitario)}</b></div>
      </div>

      <form action={guardarCompra} className="flex flex-wrap items-center gap-2 border-t border-borde pt-4">
        <input type="hidden" name="material_id" value={m.id} />
        <input type="hidden" name="fecha" value={hoy()} />
        <input name="cantidad" type="number" step="any" min="0" inputMode="decimal" placeholder={`Agregar (${m.unidad})`} required className="input flex-1 basis-32" />
        <input name="costo_total" type="number" min="0" inputMode="numeric" placeholder="Costo total" className="input w-32" />
        <button className="btn"><Plus size={16} /> Stock</button>
      </form>

      <details className="group text-sm">
        <summary className="flex min-h-9 cursor-pointer list-none items-center gap-2 text-suave transition-colors duration-150 hover:text-cafe">
          <Pencil size={14} /> Editar
        </summary>
        <form action={guardarMaterial.bind(null, m.id)} className="mt-3 flex flex-wrap items-center gap-2">
          {m.basico ? (
            <>
              <input type="hidden" name="nombre" value={m.nombre} />
              <input type="hidden" name="unidad" value={m.unidad} />
              {m.es_cera && <input type="hidden" name="es_cera" value="on" />}
            </>
          ) : (
            <>
              <input name="nombre" defaultValue={m.nombre} required className="input flex-1 basis-full sm:basis-40" />
              <select name="unidad" defaultValue={m.unidad} className="input w-28">
                {UNIDADES.map(u => <option key={u}>{u}</option>)}
              </select>
            </>
          )}
          <input name="costo_unitario" type="number" step="any" inputMode="decimal" defaultValue={m.costo_unitario} className="input w-36 flex-1" aria-label="Costo por unidad" />
          {!m.basico && (
            <label className="flex min-h-11 cursor-pointer items-center gap-2">
              <input name="es_cera" type="checkbox" defaultChecked={m.es_cera} className="size-5 accent-terracota" /> Es cera
            </label>
          )}
          <div className="ml-auto flex items-center gap-2">
            {!m.basico && (
              <button formAction={borrarMaterial.bind(null, m.id)} aria-label={`Borrar ${m.nombre}`} className="btn-claro px-3 text-suave"><Trash2 size={16} /></button>
            )}
            <button className="btn">Guardar</button>
          </div>
        </form>
      </details>
    </article>
  )
}

export default async function Insumos() {
  const materiales = ok(await db().from('materiales_stock').select().order('nombre'))
  const basicos = materiales.filter(m => m.basico)
  const otros = materiales.filter(m => !m.basico)

  return (
    <>
      <Encabezado titulo="Insumos" texto="Lo que tienes para gastar. La cera y la esencia siempre están; agrega los demás insumos que uses." />

      <div className="grid gap-3 md:grid-cols-2">
        {basicos.map(m => <Tarjeta key={m.id} m={m} />)}
      </div>

      <h2 className="pt-2 font-display text-3xl font-semibold">Otros insumos</h2>
      <form action={guardarMaterial.bind(null, null)} className="entrada card space-y-3 bg-arena">
        <p className="text-sm font-semibold">Agregar insumo nuevo</p>
        <div className="flex flex-wrap items-center gap-2">
          <input name="nombre" placeholder="Nombre (vaso, mecha, lata…)" required className="input flex-1 basis-full sm:basis-48" />
          <select name="unidad" className="input w-28">
            {UNIDADES.map(u => <option key={u}>{u}</option>)}
          </select>
          <input name="costo_unitario" type="number" step="any" inputMode="decimal" placeholder="Costo por unidad" className="input w-40 flex-1" />
          <button className="btn">Agregar</button>
        </div>
      </form>
      <div className="grid gap-3 md:grid-cols-2">
        {otros.map(m => <Tarjeta key={m.id} m={m} />)}
      </div>
    </>
  )
}
