import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function POST(req: NextRequest) {
  try {
    const { assessment, plan } = await req.json()
    if (!assessment?.trim()) return NextResponse.json({ codes: [] })

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-lite' })
    const prompt = `
한국 의료 코딩 전문가로서 아래 내용에 맞는 KCD 코드를 추천하세요.

Assessment: ${assessment}
Plan: ${plan ?? ''}

[JSON 배열만 출력, 다른 텍스트 없이]
[{"code":"J06.9","name":"급성 상기도 감염","confidence":0.95}]

최대 4개, confidence 높은 순으로.
`
    const result = await model.generateContent(prompt)
    const raw = result.response.text().replace(/```json|```/g, '').trim()
    const codes = JSON.parse(raw)
    return NextResponse.json({ codes })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ codes: [] })
  }
}
