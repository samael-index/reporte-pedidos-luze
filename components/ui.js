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
