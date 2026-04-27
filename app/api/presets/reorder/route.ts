import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Accepts { ids: string[] } — ordered array of user preset IDs
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { ids } = await req.json()
  if (!Array.isArray(ids)) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })

  const updates = ids.map((id: string, index: number) =>
    supabase
      .from('presets')
      .update({ sort_order: index + 1 })
      .eq('id', id)
      .eq('user_id', user.id)
      .eq('is_default', false)
  )

  await Promise.all(updates)
  return NextResponse.json({ ok: true })
}
