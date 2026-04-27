import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await supabase
    .from('presets')
    .select('*')
    .eq('user_id', user.id)
    .order('is_default', { ascending: false })
    .order('sort_order', { ascending: true })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()

  // Calculate next sort_order for user presets
  const { data: existing } = await supabase
    .from('presets')
    .select('sort_order')
    .eq('user_id', user.id)
    .eq('is_default', false)
    .order('sort_order', { ascending: false })
    .limit(1)

  const nextOrder = existing && existing.length > 0 ? (existing[0].sort_order ?? 0) + 1 : 1

  const { data, error } = await supabase
    .from('presets')
    .insert({
      name: body.name,
      template_text: body.template_text,
      use_abbreviations: body.use_abbreviations ?? true,
      is_default: body.is_default ?? false,
      sort_order: body.sort_order ?? nextOrder,
      user_id: user.id,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
