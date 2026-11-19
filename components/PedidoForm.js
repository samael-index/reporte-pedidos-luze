import { guardarPedido } from '@/app/actions'
import { ESTADOS, hoy } from '@/lib/format'

export default function PedidoForm({ pedido = {} }) {
  return (
    <form action={guardarPedido.bind(null, pedido.id || null)} className="entrada card grid grid-cols-2 gap-x-3 gap-y-4">
      <label className="label col-span-2">Cliente
        <input name="cliente" defaultValue={pedido.cliente} required className="input mt-1 text-cafe" />
      </label>
      <label className="label col-span-2 sm:col-span-1">Teléfono
        <input name="telefono" type="tel" inputMode="tel" defaultValue={pedido.telefono} className="input mt-1 text-cafe" />
      </label>
      <label className="label col-span-2 sm:col-span-1">Producto
        <input name="producto" defaultValue={pedido.producto} className="input mt-1 text-cafe" />
      </label>
      <label className="label col-span-2">Anotación
        <textarea name="anotacion" defaultValue={pedido.anotacion} rows="2" className="input mt-1 text-cafe" />
      </label>
      <label className="label">Fecha de entrada
        <input name="fecha_entrada" type="date" defaultValue={pedido.fecha_entrada || hoy()} required className="input mt-1 text-cafe" />
      </label>
      <label className="label">Fecha de entrega
        <input name="fecha_entrega" type="date" defaultValue={pedido.fecha_entrega} className="input mt-1 text-cafe" />
      </label>
      <label className="label">Unidades
        <input name="unidades" type="number" inputMode="numeric" min="0" defaultValue={pedido.unidades || ''} placeholder="0" className="input mt-1 text-cafe" />
      </label>
      <label className="label">Total a cobrar
        <input name="total" type="number" inputMode="numeric" defaultValue={pedido.total} className="input mt-1 text-cafe" />
      </label>
      <label className="label">Otros costos
        <input name="otros_costos" type="number" inputMode="numeric" min="0" defaultValue={pedido.otros_costos || ''} placeholder="Empaque, envío…" className="input mt-1 text-cafe" />
      </label>
      <label className="label">Estado
        <select name="estado" defaultValue={pedido.estado} className="input mt-1 capitalize text-cafe">
          {ESTADOS.map(e => <option key={e}>{e}</option>)}
        </select>
      </label>
      <button className="btn col-span-2">Guardar pedido</button>
    </form>
  )
}
