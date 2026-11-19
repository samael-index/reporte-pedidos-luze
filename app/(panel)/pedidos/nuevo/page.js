import PedidoForm from '@/components/PedidoForm'
import { Encabezado } from '@/components/ui'

export default function Nuevo() {
  return (
    <>
      <Encabezado titulo="Nuevo pedido" texto="Después de guardar podrás agregar materiales y abonos." />
      <PedidoForm />
    </>
  )
}
