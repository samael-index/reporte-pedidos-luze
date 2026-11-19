'use client'

import { Trash2 } from 'lucide-react'
import { borrarPedido } from '@/app/actions'

export default function BorrarPedido({ id, cliente, texto }) {
  return (
    <form
      action={borrarPedido.bind(null, id)}
      onSubmit={e => {
        if (!confirm(`¿Eliminar el pedido de ${cliente}? Se borran también sus materiales y abonos.`)) e.preventDefault()
      }}
    >
      {texto ? (
        <button className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-suave transition-colors duration-150 hover:text-terracota">
          <Trash2 size={16} /> {texto}
        </button>
      ) : (
        <button aria-label={`Eliminar pedido de ${cliente}`} className="btn-claro px-3 text-suave hover:text-terracota">
          <Trash2 size={18} strokeWidth={1.75} />
        </button>
      )}
    </form>
  )
}
