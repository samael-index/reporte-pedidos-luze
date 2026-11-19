import { Trash2 } from 'lucide-react'
import { borrarMaterial, guardarMaterial } from '@/app/actions'
import { Barra, Encabezado } from '@/components/ui'
import { db, ok } from '@/lib/db'
import { UNIDADES, cantidad } from '@/lib/format'

function Fila({ material }) {
  const nuevo = !material
  const m = material || {}
  return (
    <form action={guardarMaterial.bind(null, m.id || null)} className={`entrada card space-y-3 ${nuevo ? 'bg-arena' : ''}`}>
      {nuevo && <h2 className="text-2xl font-semibold">Nuevo material</h2>}
      <div className="flex flex-wrap items-center gap-2">
        <input name="nombre" defaultValue={m.nombre} placeholder="Nombre" required className="input flex-1 basis-full sm:basis-48" />
        <select name="unidad" defaultValue={m.unidad} className="input w-28">
          {UNIDADES.map(u => <option key={u}>{u}</option>)}
        </select>
        <input name="costo_unitario" type="number" step="any" inputMode="decimal" defaultValue={m.costo_unitario} placeholder="Costo por unidad" className="input w-36 flex-1" />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
          <input name="es_cera" type="checkbox" defaultChecked={m.es_cera} className="size-5 accent-terracota" /> Es cera
        </label>
        <div className="flex items-center gap-2">
          {!nuevo && (
            <button formAction={borrarMaterial.bind(null, m.id)} aria-label={`Borrar ${m.nombre}`} className="btn-claro px-3 text-suave">
              <Trash2 size={16} />
            </button>
          )}
          <button className="btn">{nuevo ? 'Agregar' : 'Guardar'}</button>
        </div>
      </div>
      {!nuevo && (
        <div className="space-y-2 border-t border-borde pt-3">
          <div className="grid grid-cols-3 gap-2 text-sm">
            <div><span className="label">Comprado</span><b className="cifra">{cantidad(m.comprado)} {m.unidad}</b></div>
            <div><span className="label">Usado</span><b className="cifra">{cantidad(m.usado)} {m.unidad}</b></div>
            <div><span className="label">Disponible</span><b className={`cifra ${m.disponible < 0 ? 'text-terracota' : ''}`}>{cantidad(m.disponible)} {m.unidad}</b></div>
          </div>
          {m.comprado > 0 && <Barra valor={m.usado} max={m.comprado} color={m.disponible / m.comprado <= 0.2 ? 'bg-terracota' : 'bg-oliva'} />}
        </div>
      )}
    </form>
  )
}

export default async function Materiales() {
  const materiales = ok(await db().from('materiales_stock').select().order('nombre'))
  return (
    <>
      <Encabezado titulo="Inventario" texto="Costo por unidad de medida (gramo, mililitro, unidad o metro) y cuánto te queda de cada material." />
      <Fila />
      <div className="grid gap-3 md:grid-cols-2">
        {materiales.map(m => <Fila key={m.id} material={m} />)}
      </div>
    </>
  )
}
