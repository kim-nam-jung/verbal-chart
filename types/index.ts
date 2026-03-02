export interface SoapNote {
  subjective: string
  objective: string
  assessment: string
  plan: string
}

export interface DurWarning {
  drug: string
  warning: string
  severity: 'high' | 'medium' | 'low'
}

export interface KcdCode {
  code: string
  name: string
  confidence: number
}
