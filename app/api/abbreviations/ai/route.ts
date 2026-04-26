import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
const MODEL = process.env.GOOGLE_GEMINI_MODEL ?? 'gemini-2.5-flash'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { message, current } = await req.json()

  const model = genAI.getGenerativeModel({ model: MODEL })

  const prompt = `You are a medical abbreviation manager assistant for Korean doctors.
The user wants to manage their personal abbreviations list.

Current user abbreviations (JSON):
${JSON.stringify(current, null, 2)}

User request (Korean): "${message}"

Analyze the request and determine what operations to perform (add, edit, delete).
Respond with ONLY a valid JSON object — no markdown, no explanation:
{
  "message": "Korean confirmation message of what was done",
  "operations": [
    { "action": "add", "abbreviation": "...", "expansion": "..." },
    { "action": "edit", "id": "...", "abbreviation": "...", "expansion": "..." },
    { "action": "delete", "id": "..." }
  ]
}`

  try {
    const result = await model.generateContent(prompt)
    const raw = result.response.text().replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(raw)

    let updated = false
    for (const op of (parsed.operations ?? [])) {
      if (op.action === 'add') {
        await supabase.from('abbreviations').insert({ user_id: user.id, abbreviation: op.abbreviation, expansion: op.expansion })
        updated = true
      } else if (op.action === 'edit' && op.id) {
        await supabase.from('abbreviations')
          .update({ abbreviation: op.abbreviation, expansion: op.expansion })
          .eq('id', op.id).eq('user_id', user.id)
        updated = true
      } else if (op.action === 'delete' && op.id) {
        await supabase.from('abbreviations')
          .delete().eq('id', op.id).eq('user_id', user.id)
        updated = true
      }
    }

    return NextResponse.json({ message: parsed.message, updated })
  } catch {
    return NextResponse.json({ error: 'AI 처리 오류' }, { status: 500 })
  }
}
