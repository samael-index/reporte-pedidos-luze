export const ESTADOS = ['pendiente', 'en producción', 'listo', 'entregado']
export const UNIDADES = ['g', 'ml', 'unidad', 'metro']

export const dinero = n => {
  const v = Math.round(n || 0)
  return (v < 0 ? '-$' : '$') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

export const fecha = f => (f ? f.split('-').reverse().join('/') : 'Sin fecha')

export const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' })

export const semana = () => {
  const d = new Date(hoy() + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7))
  const inicio = d.toISOString().slice(0, 10)
  d.setUTCDate(d.getUTCDate() + 6)
  return [inicio, d.toISOString().slice(0, 10)]
}

export const margen = p => (p.total > 0 ? Math.round((p.ganancia / p.total) * 100) : 0)

export const whatsapp = telefono => {
  const n = telefono.replace(/\D/g, '')
  return `https://wa.me/${n.length === 10 ? '57' + n : n}`
}

export const cantidad = n => new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 }).format(n || 0)

export const porUnidad = (valor, unidades) => (unidades > 0 ? valor / unidades : null)

export const suma = (lista, campo) => lista.reduce((t, p) => t + Number(p[campo] || 0), 0)

export const CERA_BAJA = 0.2

export const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

export const SIGUIENTE = { pendiente: 'en producción', 'en producción': 'listo', listo: 'entregado' }

export const MARGEN_BAJO = 30

export const diasPara = f => (f ? Math.round((new Date(f + 'T00:00:00Z') - new Date(hoy() + 'T00:00:00Z')) / 86400000) : null)

export const plazo = (f, estado) => {
  if (estado === 'entregado') return { texto: 'Entregado', nivel: 'ok' }
  const d = diasPara(f)
  if (d === null) return { texto: 'Sin fecha de entrega', nivel: 'sin' }
  const trabajo = estado !== 'listo'
  if (d < 0) return { texto: `Vencido hace ${-d} ${d === -1 ? 'día' : 'días'}`, nivel: 'vencido', vibra: trabajo }
  if (d === 0) return { texto: 'Es hoy', nivel: 'urgente', vibra: trabajo }
  if (d === 1) return { texto: 'Mañana', nivel: 'urgente', vibra: trabajo }
  if (d <= 3) return { texto: `En ${d} días`, nivel: 'pronto', vibra: trabajo }
  return { texto: `En ${d} días`, nivel: 'ok' }
}
