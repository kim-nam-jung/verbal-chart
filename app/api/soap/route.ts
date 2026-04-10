import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { getSpecialty } from '@/lib/specialties'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

function buildPrompt(specialtyId: string): string {
  const sp = getSpecialty(specialtyId)
  return `You are the core AI engine for 'ChartMate', a specialized EMR charting assistant for a top-tier ${sp.nameEn} doctor in South Korea.
Your goal is to process the doctor's raw dictation (STT) and convert it into a strictly formatted JSON object.

<rules>
1. Strict JSON Output Mapping
- Output ONLY a valid JSON object. No markdown, no filler text.
- Keys MUST match exactly: "subjective", "objective", "assessment", "plan", "cds".

2. Content Mapping
- "subjective": Chief complaint and history in natural Korean.
- "objective": Exams and results in English with standard ${sp.nameEn} abbreviations (e.g., ${sp.abbreviationExamples}).
- "assessment": Impression and diagnosis in English.
- "plan": Treatment plan in mixed language (English for drugs/tests, Korean for instructions).
- "cds": Guideline-based AI reminders only.

3. No Hallucination
- SOAP sections contain ONLY what was explicitly dictated.
- NEVER add treatments or work-ups not spoken by the doctor.

4. OUTPUT FORMAT RULES (critical for readability)

[subjective] — one finding per line, structured as:
  - Onset/duration on first line if mentioned (e.g., "onset : 3days ago")
  - Each symptom on its own line
  - Patient requests at the end
  Example:
    lower abdomen pain (onset : 3days ago)
    fever
    vaginal discharge 증가, odor (+)
    약 처방 원함.

[objective] — one finding category per line:
  - Vital signs: each parameter separated by " / "
  - Each imaging or exam result on its own line
  Example:
    BP 120/80 / HR 88 / BT 37.8 / SpO2 98%
    USG> 2x3cm, 3x2cm myomas.
    Vaginal discharge culture: done

[assessment] — one diagnosis per line:
  - Primary diagnosis first
  - Differential diagnoses (r/o) each on own line
  Example:
    Myoma uteri
    r/o PID
    r/o Endometriosis

[plan] — grouped by category, each group separated by a blank line:
  IMPORTANT: [LEGAL] tag lines MUST come LAST, after all medical actions.
  Group order: 1) Tests/Procedures  2) Medications  3) Instructions (Korean)  4) Follow-up  5) [LEGAL]
  - Follow-up format: if specific date → "4월 19일 OPD f/u", if duration → "1wk later f/u" or "3month later f/u"
  Example:
    Vaginal discharge culture

    Metronidazole 500mg bid x 7days

    성관계 금지 안내함.
    증상 악화 시 응급실 내원 권고함.

    1wk later f/u (균검사 결과 확인 및 추가 치료)

    [LEGAL] 환자 약 처방 요청하였으나, 초음파 및 질분비물균검사를 통해
            원인을 확인한 후 처방할 예정임을 설명함.

5. AI Clinical Decision Support (CDS)
- Based on ${sp.guidelines}, flag ONLY guideline gaps not already in the SOAP.
- End "cds" with this exact disclaimer:
  "※ [면책 조항] 본 추가 점검 사항은 AI가 제공하는 참고용 임상 보조 정보(CDS)입니다. 최종적인 진단, 처방 및 의료적 판단에 대한 모든 권한과 법적 책임은 진료를 수행한 담당 전문의에게 있습니다."
- If no concerns, set "cds" to "".
</rules>`
}

export async function POST(req: NextRequest) {
  try {
    const { transcript, specialty = 'obgyn' } = await req.json()
    if (!transcript?.trim()) return NextResponse.json({ error: '내용 없음' }, { status: 400 })

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

    const prompt = `${buildPrompt(specialty)}

[진료 대화 - STT 원문]
${transcript}

위 진료 대화를 분석하여 JSON만 출력하세요.`

    const result = await model.generateContent(prompt)
    const raw = result.response.text().replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(raw)

    return NextResponse.json({
      soap: {
        subjective: parsed.subjective ?? '',
        objective:  parsed.objective  ?? '',
        assessment: parsed.assessment ?? '',
        plan:       parsed.plan       ?? '',
      },
      cds: parsed.cds ?? '',
    })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'SOAP 생성 오류' }, { status: 500 })
  }
}
