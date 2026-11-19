import { Encabezado, Kpi } from '@/components/ui'
import { db, ok } from '@/lib/db'
import { dinero, hoy, margen, suma } from '@/lib/format'

export default async function Resumen({ searchParams }) {
  const { mes = hoy().slice(0, 7) } = await searchParams
  const todos = ok(await db().from('pedidos_calc').select())
  const delMes = todos.filter(p => p.fecha_entrada.startsWith(mes))
  const total = suma(delMes, 'total')
  const ganancia = suma(delMes, 'ganancia')

  return (
    <>
      <Encabezado titulo="Resumen del mes" texto="Pedidos que entraron en el mes elegido." />
      <form className="entrada flex gap-2">
        <input name="mes" type="month" defaultValue={mes} className="input max-w-52" />
        <button className="btn">Ver</button>
      </form>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Kpi titulo="Ventas" valor={dinero(total)} nota={`${delMes.length} pedidos · ${suma(delMes, 'unidades')} unidades`} />
        <Kpi titulo="Costos" valor={dinero(suma(delMes, 'costo'))} nota="materiales y otros costos" />
        <Kpi titulo="Ganancia" valor={dinero(ganancia)} nota={`Margen ${margen({ total, ganancia })} %`} destacado />
        <Kpi titulo="Cera usada" valor={`${new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(suma(delMes, 'cera_usada'))} g`} nota="en estos pedidos" />
        <Kpi titulo="Por cobrar del mes" valor={dinero(suma(delMes, 'saldo'))} nota="saldo de estos pedidos" />
        <Kpi titulo="Por cobrar en total" valor={dinero(suma(todos, 'saldo'))} nota="todos los pedidos" />
      </div>
    </>
  )
}
