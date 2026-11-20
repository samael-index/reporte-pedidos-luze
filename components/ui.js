import { Clock } from 'lucide-react'
import { ESTADOS, fecha, plazo } from '@/lib/format'

export function Encabezado({ titulo, texto, children }) {
  return (
    <div className="entrada flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="titulo">{titulo}</h1>
        {texto && <p className="mt-1 text-sm text-suave">{texto}</p>}
      </div>
      {children}
    </div>
  )
}

export function Kpi({ titulo, valor, nota, Icono, destacado }) {
  return (
    <div className={`entrada card flex flex-col gap-1 ${destacado ? 'border-terracota/40 bg-arena' : ''}`}>
      <div className="flex items-center justify-between text-suave">
        <span className="label">{titulo}</span>
        {Icono && <Icono size={16} strokeWidth={1.75} />}
      </div>
      <b className="cifra text-2xl leading-tight sm:text-[1.65rem]">{valor}</b>
      {nota && <span className="text-xs text-suave">{nota}</span>}
    </div>
  )
}

export function Barra({ valor, max, color = 'bg-terracota' }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (valor / max) * 100)) : 0
  return (
    <div className="h-2 overflow-hidden rounded-full bg-arena">
      <div className={`barra h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function Estado({ estado }) {
  const tono = {
    pendiente: 'bg-arena text-oscuro',
    'en producción': 'bg-ambar/30 text-[#6B4A0F]',
    listo: 'bg-oliva/15 text-[#4A5628]',
    entregado: 'bg-cafe text-crema',
  }[estado]
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${tono}`}>{estado}</span>
}

export function Plazo({ fecha: f, estado, corto }) {
  const p = plazo(f, estado)
  const tono = {
    vencido: 'bg-[#B3261E] text-white',
    urgente: 'bg-terracota text-white',
    pronto: 'bg-ambar/35 text-[#6B4A0F]',
    ok: 'bg-arena text-oscuro',
    sin: 'bg-arena text-suave',
  }[p.nivel]
  return (
    <span className={`relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${tono} ${p.vibra ? (p.nivel === 'pronto' ? 'vibra' : 'vibra-fuerte latido') : ''}`}>
      <Clock size={12} strokeWidth={2} aria-hidden="true" />
      {corto ? p.texto : `${f ? fecha(f) + ' · ' : ''}${p.texto}`}
    </span>
  )
}

export function Pasos({ estado }) {
  const i = ESTADOS.indexOf(estado)
  return (
    <ol className="flex items-center gap-1.5" aria-label={`Estado: ${estado}`}>
      {ESTADOS.map((e, n) => (
        <li key={e} className="flex flex-1 flex-col gap-1">
          <span className={`h-1.5 rounded-full transition-colors duration-300 ${n <= i ? (i === 3 ? 'bg-cafe' : 'bg-terracota') : 'bg-borde'}`} />
          <span className={`text-[10px] capitalize leading-none ${n === i ? 'font-semibold text-cafe' : 'text-suave'}`}>{e}</span>
        </li>
      ))}
    </ol>
  )
}
