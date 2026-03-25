import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

const { GoogleGenerativeAI } = require('@google/generative-ai')
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!, { apiVersion: 'v1beta' })
export async function POST(req: NextRequest) {
  try {
    const { transcript } = await req.json()
    if (!transcript?.trim()) return NextResponse.json({ error: '내용 없음' }, { status: 400 })

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
    const prompt = `
당신은 한국의 숙련된 의사입니다. 아래 진료 대화를 분석하여 SOAP 형식의 진료기록을 작성하세요.
법적으로 중요한 문구(합병증 설명, 환자 동의 등)는 [LEGAL] 태그로 감싸주세요.   

[진료 대화]
${transcript}

[출력 - 반드시 JSON만, 다른 텍스트 없이]
{
  "subjective": "환자 호소 증상",
  "objective": "객관적 소견 (언급된 경우만)",
  "assessment": "진단 및 평가",
  "plan": "치료 계획, 처방"
}
`
    const result = await model.generateContent(prompt)
    const raw = result.response.text().replace(/```json|```/g, '').trim()
    const soap = JSON.parse(raw)
    return NextResponse.json({ soap })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'SOAP 생성 오류' }, { status: 500 })
  }
}
