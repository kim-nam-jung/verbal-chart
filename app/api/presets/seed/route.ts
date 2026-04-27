import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { DEFAULT_PRESETS } from '@/lib/constants/defaultPresets'

export async function POST() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Skip if user already has default presets
  const { count } = await supabase
    .from('presets')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('is_default', true)

  if (count && count > 0) return NextResponse.json({ seeded: false })

  // Get user's specialty
  const { data: profile } = await supabase
    .from('profiles')
    .select('specialty')
    .eq('id', user.id)
    .single()

  const specialty = profile?.specialty ?? 'obgyn'
  const presets = DEFAULT_PRESETS[specialty] ?? DEFAULT_PRESETS['obgyn']

  const rows = presets.map((p, i) => ({
    user_id: user.id,
    name: p.name,
    template_text: p.template_text,
    use_abbreviations: true,
    is_default: true,
    sort_order: i + 1,
  }))

  const { error } = await supabase.from('presets').insert(rows)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ seeded: true, count: rows.length })
}
