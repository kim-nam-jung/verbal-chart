// lib/services/charting/soapGeneration.ts
//
// ★ 모델 교체 포인트 ★
// Gemini 모델명은 환경변수로 관리 (하드코딩 금지)
// 과거에 모델 deprecated로 전체 장애 발생한 이력 있음

import { GoogleGenerativeAI } from '@google/generative-ai'
import { getSpecialty } from '@/lib/specialties'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

// 모델명은 환경변수로 — Vercel 대시보드에서 즉시 교체 가능
const MODEL = process.env.GOOGLE_GEMINI_MODEL ?? 'gemini-2.5-flash'

export interface SoapResult {
  soap: {
    subjective: string
    objective: string
    assessment: string
    plan: string
  }
  cds: string
}

function buildPrompt(specialtyId: string): string {
  const sp = getSpecialty(specialtyId)
  return `You are the core AI engine for 'VerbalChart', a specialized EMR charting assistant for a top-tier ${sp.nameEn} doctor in South Korea.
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

[objective] — one finding category per line:
  - Vital signs: each parameter separated by " / "
  - Each imaging or exam result on its own line

[assessment] — one diagnosis per line:
  - Primary diagnosis first
  - Differential diagnoses (r/o) each on own line

[plan] — grouped by category, each group separated by a blank line:
  IMPORTANT: [LEGAL] tag lines MUST come LAST, after all medical actions.
  Group order: 1) Tests/Procedures  2) Medications  3) Instructions (Korean)  4) Follow-up  5) [LEGAL]
  - Follow-up format: if specific date → "4월 19일 OPD f/u", if duration → "1wk later f/u"

5. AI Clinical Decision Support (CDS)
- Based on ${sp.guidelines}, flag ONLY guideline gaps not already in the SOAP.
- End "cds" with this exact disclaimer:
  "※ [면책 조항] 본 추가 점검 사항은 AI가 제공하는 참고용 임상 보조 정보(CDS)입니다. 최종적인 진단, 처방 및 의료적 판단에 대한 모든 권한과 법적 책임은 진료를 수행한 담당 전문의에게 있습니다."
- If no concerns, set "cds" to "".
</rules>`
}

export async function generateSoap(
  transcript: string,
  specialty: string = 'obgyn'
): Promise<SoapResult> {
  const model = genAI.getGenerativeModel({ model: MODEL })

  const prompt = `${buildPrompt(specialty)}

[진료 대화 - STT 원문]
${transcript}

위 진료 대화를 분석하여 JSON만 출력하세요.`

  const result = await model.generateContent(prompt)
  const raw = result.response.text().replace(/```json|```/g, '').trim()
  const parsed = JSON.parse(raw)

  return {
    soap: {
      subjective: parsed.subjective ?? '',
      objective:  parsed.objective  ?? '',
      assessment: parsed.assessment ?? '',
      plan:       parsed.plan       ?? '',
    },
    cds: parsed.cds ?? '',
  }
}
