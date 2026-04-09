import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function POST(req: NextRequest) {
  try {
    const { transcript } = await req.json()
    if (!transcript?.trim()) return NextResponse.json({ error: '내용 없음' }, { status: 400 })

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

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
  "plan": "치료 계획, 처방",
  "checklist": {
    "missing_history": ["누락된 문진 항목 (없으면 빈 배열)"],
    "missing_exam": ["누락된 진찰 항목 (없으면 빈 배열)"],
    "missing_tests": ["누락된 검사 항목 (없으면 빈 배열)"],
    "drug_concerns": ["처방 재검토 필요 항목 (없으면 빈 배열)"]
  }
}
`

    const result = await model.generateContent(prompt)
    const raw = result.response.text().replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(raw)

    return NextResponse.json({
      soap: {
        subjective: parsed.subjective,
        objective: parsed.objective,
        assessment: parsed.assessment,
        plan: parsed.plan,
      },
      checklist: parsed.checklist ?? {
        missing_history: [],
        missing_exam: [],
        missing_tests: [],
        drug_concerns: [],
      },
    })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'SOAP 생성 오류' }, { status: 500 })
  }
}
