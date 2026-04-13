// lib/services/charting/kcdService.ts

import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
const MODEL = process.env.GOOGLE_GEMINI_MODEL ?? 'gemini-2.5-flash'

export interface KcdCode {
  code: string
  name: string
  confidence: number
}

export async function extractKcdCodes(
  assessment: string,
  plan: string = ''
): Promise<KcdCode[]> {
  if (!assessment?.trim()) return []

  const model = genAI.getGenerativeModel({ model: MODEL })

  const prompt = `
한국 의료 코딩 전문가로서 아래 내용에 맞는 KCD 코드를 추천하세요.
Assessment: ${assessment}
Plan: ${plan}
[JSON 배열만 출력, 다른 텍스트 없이]
[{"code":"J06.9","name":"급성 상기도 감염","confidence":0.95}]
최대 4개, confidence 높은 순으로.
`

  const result = await model.generateContent(prompt)
  const raw = result.response.text().replace(/```json|```/g, '').trim()
  return JSON.parse(raw)
}
