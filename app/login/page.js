import { entrar } from '@/app/actions'

export default async function Login({ searchParams }) {
  const { error } = await searchParams
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form action={entrar} className="entrada card w-full max-w-sm space-y-5 !p-7">
        <div className="text-center">
          <p className="font-display text-4xl font-semibold">Velas <i className="text-terracota">Luze</i></p>
          <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.3em] text-suave">Pedidos</p>
        </div>
        <label className="label">Contraseña
          <input name="clave" type="password" autoComplete="current-password" autoFocus className="input mt-1" />
        </label>
        {error && <p className="text-sm text-terracota">Contraseña incorrecta</p>}
        <button className="btn w-full">Entrar</button>
      </form>
    </main>
  )
}
