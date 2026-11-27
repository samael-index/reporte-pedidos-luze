import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

// Vercel Cron llama a esta ruta cada día para que Supabase (plan Free) no pause el proyecto por inactividad.
export async function GET(request) {
  const secreto = process.env.CRON_SECRET
  if (secreto && request.headers.get('authorization') !== `Bearer ${secreto}`) {
    return Response.json({ ok: false }, { status: 401 })
  }
  const { error } = await db().from('pedidos').select('id', { count: 'exact', head: true })
  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 })
  return Response.json({ ok: true, hora: new Date().toISOString() })
}
