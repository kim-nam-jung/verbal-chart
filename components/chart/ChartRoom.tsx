'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { useAdaptiveDebounce } from '@/lib/adaptiveDebounce'
import type { SoapNote, DurWarning, KcdCode } from '@/types'
import TranscriptPanel from './TranscriptPanel'
import SoapPanel from './SoapPanel'
import DecisionPanel from './DecisionPanel'
import ChartHeader from './ChartHeader'

const emptySoap: SoapNote = { subjective: '', objective: '', assessment: '', plan: '' }

export default function ChartRoom({ userName }: { userName: string }) {
  const [isRecording, setIsRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [interimText, setInterimText] = useState('')
  const [soap, setSoap] = useState<SoapNote>(emptySoap)
  const [durWarnings, setDurWarnings] = useState<DurWarning[]>([])
  const [kcdCodes, setKcdCodes] = useState<KcdCode[]>([])
  const [soapUpdated, setSoapUpdated] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const { debounce, cancel } = useAdaptiveDebounce()

  // 단축키: Ctrl+Enter → 전체 복사
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        copyAll()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [soap, kcdCodes])

  // 전사 내용 변경 시 SOAP 실시간 업데이트
  useEffect(() => {
    if (!transcript.trim() || !isRecording) return
    debounce(async () => {
      await updateSoap(transcript)
    }, transcript)
  }, [transcript, isRecording])

  const updateSoap = async (text: string) => {
    try {
      setIsProcessing(true)
      const [soapRes, durRes, kcdRes] = await Promise.all([
        fetch('/api/soap', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ transcript: text }) }),
        fetch('/api/dur', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plan: text }) }),
        fetch('/api/kcd', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ assessment: text, plan: text }) }),
      ])
      const [soapData, durData, kcdData] = await Promise.all([soapRes.json(), durRes.json(), kcdRes.json()])
      if (soapData.soap) {
        setSoap(soapData.soap)
        setSoapUpdated(true)
        setTimeout(() => setSoapUpdated(false), 2000)
      }
      if (durData.warnings) setDurWarnings(durData.warnings)
      if (kcdData.codes) setKcdCodes(kcdData.codes)
    } catch { /* silent */ } finally {
      setIsProcessing(false)
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' })
      chunksRef.current = []

      recorder.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
      recorder.start(3000) // 3초마다 청크

      // 15초마다 누적 오디오 → STT 전송
      intervalRef.current = setInterval(async () => {
        if (chunksRef.current.length === 0) return
        // 현재 청크를 복사 후 즉시 비움 → 중복 전사 방지
        const currentChunks = [...chunksRef.current]
        chunksRef.current = []
        const blob = new Blob(currentChunks, { type: 'audio/webm' })
        const fd = new FormData()
        fd.append('audio', blob)
        try {
          const res = await fetch('/api/transcribe', { method: 'POST', body: fd })
          const data = await res.json()
          if (data.text?.trim()) {
            setTranscript(prev => prev ? `${prev} ${data.text.trim()}` : data.text.trim())
          }
        } catch { /* retry next interval */ }
      }, 15000)

      mediaRecorderRef.current = recorder
      setIsRecording(true)
      setTranscript('')
      setSoap(emptySoap)
      setDurWarnings([])
      setKcdCodes([])
    } catch (e) {
      alert('마이크 권한을 허용해주세요.')
    }
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    mediaRecorderRef.current?.stream.getTracks().forEach(t => t.stop())
    if (intervalRef.current) clearInterval(intervalRef.current)
    cancel()
    setIsRecording(false)
    // 최종 SOAP 업데이트
    if (transcript.trim()) updateSoap(transcript)
  }

  const copyAll = useCallback(() => {
    const soapText = `[S] ${soap.subjective}\n[O] ${soap.objective}\n[A] ${soap.assessment}\n[P] ${soap.plan}`
    const kcdText = kcdCodes.map(k => `${k.code} ${k.name}`).join(', ')
    navigator.clipboard.writeText(`${soapText}\n\n[KCD] ${kcdText}`)
  }, [soap, kcdCodes])

  const reset = () => {
    setTranscript(''); setInterimText(''); setSoap(emptySoap); setDurWarnings([]); setKcdCodes([])
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      <ChartHeader
        userName={userName}
        isRecording={isRecording}
        isProcessing={isProcessing}
        onStart={startRecording}
        onStop={stopRecording}
        onReset={reset}
        onCopyAll={copyAll}
      />

      {/* 3단 레이아웃: 25% | 50% | 25% */}
      <div className="flex-1 flex gap-3 p-3 min-h-0">
        {/* 좌: 실시간 전사 (25%) */}
        <div className="w-[25%] min-w-0">
          <TranscriptPanel transcript={transcript} interimText={interimText} isRecording={isRecording} />
        </div>

        {/* 중: SOAP 노트 (50%) */}
        <div className="w-[50%] min-w-0">
          <SoapPanel soap={soap} isUpdated={soapUpdated} isRecording={isRecording} />
        </div>

        {/* 우: KCD + DUR (25%) */}
        <div className="w-[25%] min-w-0">
          <DecisionPanel kcdCodes={kcdCodes} durWarnings={durWarnings} />
        </div>
      </div>
    </div>
  )
}
