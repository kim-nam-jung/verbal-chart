export interface Specialty {
  id: string
  name: string         // 한국어 표시명
  nameEn: string       // 영문명
  abbreviationExamples: string
  guidelines: string
}

export const SPECIALTIES: Specialty[] = [
  {
    id: 'general',
    name: '일반의',
    nameEn: 'General Practice',
    abbreviationExamples: 'BP, HR, RR, BT, SpO2, BMI, wnl',
    guidelines: 'Korean Ministry of Health guidelines, USPSTF',
  },
  {
    id: 'obgyn',
    name: '산부인과',
    nameEn: 'Obstetrics & Gynecology',
    abbreviationExamples: 'BPD, AFI adq, placenta ant\' low, FHR wnl, EFW, GA, LMP, GBS, PROM',
    guidelines: 'ACOG, SMFM, Korean Society of Obstetrics and Gynecology guidelines',
  },
  {
    id: 'internal',
    name: '내과',
    nameEn: 'Internal Medicine',
    abbreviationExamples: 'BP, FBS, HbA1c, eGFR, LFT wnl, CBC, CRP, TSH, EKG',
    guidelines: 'ADA, ACC/AHA, Korean Society of Internal Medicine guidelines',
  },
  {
    id: 'orthopedics',
    name: '정형외과',
    nameEn: 'Orthopedics',
    abbreviationExamples: 'ROM, NVI intact, TTP, LE, UE, AP/lat X-ray, MRI, Fx, OA Gr.',
    guidelines: 'AAOS, Korean Orthopedic Association guidelines',
  },
  {
    id: 'pediatrics',
    name: '소아과',
    nameEn: 'Pediatrics',
    abbreviationExamples: 'Wt, Ht, HC, percentile, developmental milestone, vaccination hx, febrile Sx',
    guidelines: 'AAP, Korean Pediatric Society guidelines',
  },
  {
    id: 'dermatology',
    name: '피부과',
    nameEn: 'Dermatology',
    abbreviationExamples: 'macule, papule, vesicle, plaque, erythema, pruritus, SCORAD, BSA',
    guidelines: 'AAD, Korean Dermatological Association guidelines',
  },
  {
    id: 'ent',
    name: '이비인후과',
    nameEn: 'ENT (Otorhinolaryngology)',
    abbreviationExamples: 'TM intact, PND, rhinorrhea, tonsil grade, lymphadenopathy, PTA',
    guidelines: 'AAO-HNS, Korean Society of Otorhinolaryngology guidelines',
  },
  {
    id: 'ophthalmology',
    name: '안과',
    nameEn: 'Ophthalmology',
    abbreviationExamples: 'VA, IOP, BCVA, fundus wnl, c/d ratio, Slit lamp exam, RAPD',
    guidelines: 'AAO, Korean Ophthalmological Society guidelines',
  },
  {
    id: 'psychiatry',
    name: '정신건강의학과',
    nameEn: 'Psychiatry',
    abbreviationExamples: 'MSE, PHQ-9, GAD-7, MMSE, mood euthymic, affect flat, SI/HI',
    guidelines: 'APA DSM-5, Korean Neuropsychiatric Association guidelines',
  },
  {
    id: 'surgery',
    name: '외과',
    nameEn: 'General Surgery',
    abbreviationExamples: 'RUQ/LUQ/RLQ/LLQ, rebound tenderness, Murphy\'s sign, CT abd/pelv, NPO',
    guidelines: 'ACS, Korean Surgical Society guidelines',
  },
]

export const DEFAULT_SPECIALTY_ID = 'obgyn'

export function getSpecialty(id: string): Specialty {
  return SPECIALTIES.find(s => s.id === id) ?? SPECIALTIES.find(s => s.id === DEFAULT_SPECIALTY_ID)!
}
