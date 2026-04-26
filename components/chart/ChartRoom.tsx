'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { useAdaptiveDebounce } from '@/lib/adaptiveDebounce'
import type { SoapNote, DurWarning, KcdCode } from '@/types'
import TranscriptPanel from './TranscriptPanel'
import SoapPanel from './SoapPanel'
import DecisionPanel from './DecisionPanel'
import ChartHeader from './ChartHeader'
import PresetPanel from './PresetPanel'
import MicBridgeButton from '../charting/MicBridgeButton'
import { DEFAULT_SPECIALTY_ID } from '@/lib/specialties'

const emptySoap: SoapNote = { subjective: '', objective: '', assessment: '', plan: '' }

export default function ChartRoom({ userName }: { userName: string }) {
  const [isRecording, setIsRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [interimText, setInterimText] = useState('')
  const [soap, setSoap] = useState<SoapNote>(emptySoap)
  const [cds, setCds] = useState('')
  const [durWarnings, setDurWarnings] = useState<DurWarning[]>([])
  const [kcdCodes, setKcdCodes] = useState<KcdCode[]>([])
  const [soapUpdated, setSoapUpdated] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [transcribeError, setTranscribeError] = useState(false)
  const [specialty, setSpecialty] = useState(DEFAULT_SPECIALTY_ID)
  const [creditMinutes, setCreditMinutes] = useState<number | null>(null)
  const [micMode, setMicMode] = useState<'local' | 'mobile'>('local')

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const headerChunkRef = useRef<Blob | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const mimeTypeRef = useRef<string>('audio/webm')
  const isTranscribingRef = useRef(false)
  const failCountRef = useRef(0)
  const specialtyRef = useRef(specialty)
  const { debounce, cancel } = useAdaptiveDebounce()

  // 저장된 specialty 불러오기
  useEffect(() => {
    fetch('/api/user/specialty')
      .then(r => r.json())
      .then(data => {
        if (data.specialty) {
          setSpecialty(data.specialty)
          specialtyRef.current = data.specialty
        }
      })
      .catch(() => {})
  }, [])

  // 잔여 크레딧 불러오기
  useEffect(() => {
    fetch('/api/user/credits')
      .then(r => r.json())
      .then(data => {
        if (typeof data.remainingMinutes === 'number') {
          setCreditMinutes(data.remainingMinutes)
        }
      })
      .catch(() => {})
  }, [])

  const handleSpecialtyChange = useCallback((id: string) => {
    setSpecialty(id)
    specialtyRef.current = id
  }, [])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') copyAll()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [soap, kcdCodes])

  useEffect(() => {
    if (!transcript.trim() || !isRecording) return
    debounce(async () => {
      await updateSoap(transcript)
    }, transcript)
  }, [transcript, isRecording])

  const updateSoap = async (text: string) => {
    if (!text.trim()) return
    try {
      setIsProcessing(true)
      const [soapRes, durRes, kcdRes] = await Promise.all([
        fetch('/api/soap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transcript: text, specialty: specialtyRef.current }),
        }),
        fetch('/api/dur', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ plan: text }),
        }),
        fetch('/api/kcd', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ assessment: text, plan: text }),
        }),
      ])
      const [soapData, durData, kcdData] = await Promise.all([
        soapRes.json(), durRes.json(), kcdRes.json()
      ])
      if (soapData.soap) {
        setSoap(soapData.soap)
        setSoapUpdated(true)
        setTimeout(() => setSoapUpdated(false), 2000)
      }
      if (soapData.cds !== undefined) setCds(soapData.cds)
      if (durData.warnings) setDurWarnings(durData.warnings)
      if (kcdData.codes) setKcdCodes(kcdData.codes)
    } catch { /* silent */ } finally {
      setIsProcessing(false)
    }
  }

  const getSupportedMimeType = () => {
    const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/ogg', 'audio/mp4']
    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) return type
    }
    return ''
  }

  const sendAudioChunk = async (chunks: Blob[], mimeType: string) => {
    if (chunks.length === 0 || isTranscribingRef.current) return
    const blob = new Blob(chunks, { type: mimeType })
    if (blob.size < 1000) return
    const ext = mimeType.includes('ogg') ? 'ogg' : mimeType.includes('mp4') ? 'mp4' : 'webm'
    const file = new File([blob], `audio.${ext}`, { type: mimeType })
    const fd = new FormData()
    fd.append('audio', file)
    isTranscribingRef.current = true
    try {
      const res = await fetch('/api/transcribe', { method: 'POST', body: fd })
      const data = await res.json()
      if (data.text?.trim()) {
        setTranscript(prev => prev ? `${prev} ${data.text.trim()}` : data.text.trim())
        failCountRef.current = 0
        setTranscribeError(false)
        setCreditMinutes(prev => prev !== null ? Math.max(0, prev - 1) : null)
      }
    } catch {
      failCountRef.current += 1
      if (failCountRef.current >= 3) setTranscribeError(true)
    } finally {
      isTranscribingRef.current = false
    }
  }

  const startRecording = async () => {
    if (micMode === 'mobile') return
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mimeType = getSupportedMimeType()
      mimeTypeRef.current = mimeType
      chunksRef.current = []
      headerChunkRef.current = null
      isTranscribingRef.current = false
      failCountRef.current = 0
      setTranscribeError(false)

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream)

      recorder.ondataavailable = e => {
        if (e.data && e.data.size > 0) {
          if (!headerChunkRef.current) headerChunkRef.current = e.data
          chunksRef.current.push(e.data)
        }
      }
      recorder.start(1000)

      intervalRef.current = setInterval(async () => {
        if (chunksRef.current.length === 0) return
        const currentChunks = [...chunksRef.current]
        chunksRef.current = []
        const chunksToSend =
          headerChunkRef.current && currentChunks[0] !== headerChunkRef.current
            ? [headerChunkRef.current, ...currentChunks]
            : currentChunks
        await sendAudioChunk(chunksToSend, mimeTypeRef.current)
      }, 5000)

      mediaRecorderRef.current = recorder
      setIsRecording(true)
      setTranscript('')
      setSoap(emptySoap)
      setCds('')
      setDurWarnings([])
      setKcdCodes([])
    } catch {
      alert('마이크 권한을 허용해주세요.')
    }
  }

  const stopRecording = async () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    if (chunksRef.current.length > 0) {
      const chunksToSend =
        headerChunkRef.current && chunksRef.current[0] !== headerChunkRef.current
          ? [headerChunkRef.current, ...chunksRef.current]
          : [...chunksRef.current]
      await sendAudioChunk(chunksToSend, mimeTypeRef.current)
      chunksRef.current = []
    }
    mediaRecorderRef.current?.stop()
    mediaRecorderRef.current?.stream.getTracks().forEach(t => t.stop())
    cancel()
    setIsRecording(false)
    if (transcript.trim()) updateSoap(transcript)

    fetch('/api/user/credits')
      .then(r => r.json())
      .then(data => {
        if (typeof data.remainingMinutes === 'number') {
          setCreditMinutes(data.remainingMinutes)
        }
      })
      .catch(() => {})
  }

  const handleMobileTranscript = useCallback((text: string) => {
    setTranscript(prev => prev ? `${prev} ${text}` : text)
    setCreditMinutes(prev => prev !== null ? Math.max(0, prev - 1) : null)
  }, [])

  const copyAll = useCallback(() => {
    const soapText = `[S] ${soap.subjective}\n[O] ${soap.objective}\n[A] ${soap.assessment}\n[P] ${soap.plan}`
    const kcdText = kcdCodes.map(k => `${k.code} ${k.name}`).join(', ')
    navigator.clipboard.writeText(`${soapText}\n\n[KCD] ${kcdText}`)
  }, [soap, kcdCodes])

  const reset = () => {
    setTranscript('')
    setInterimText('')
    setSoap(emptySoap)
    setCds('')
    setDurWarnings([])
    setKcdCodes([])
    setTranscribeError(false)
    failCountRef.current = 0
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      <ChartHeader
        userName={userName}
        isRecording={isRecording}
        isProcessing={isProcessing}
        specialty={specialty}
        onSpecialtyChange={handleSpecialtyChange}
        onStart={startRecording}
        onStop={stopRecording}
        onReset={reset}
        onCopyAll={copyAll}
        creditMinutes={creditMinutes}
        disableLocalMic={micMode === 'mobile'}
      />

      {/* 모바일 마이크 버튼 */}
      <div className="px-3 pt-2 pb-1 flex items-center gap-2 shrink-0">
        <MicBridgeButton
          onTranscript={handleMobileTranscript}
          onModeChange={setMicMode}
          disabled={isRecording}
        />
        {micMode === 'mobile' && (
          <span className="text-xs text-gray-400">PC 마이크 비활성화됨</span>
        )}
      </div>

      {transcribeError && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2 text-xs text-red-600 flex items-center gap-2 shrink-0">
          ⚠️ 음성 인식에 문제가 발생했습니다. 녹음을 중지 후 다시 시작해주세요.
        </div>
      )}

      {/* 3단 레이아웃 */}
      <div className="flex-1 flex gap-3 p-3 min-h-0">

        {/* 1열: 실시간 전사 (스크롤) + KCD + DUR */}
        <div className="w-[25%] min-w-0 flex flex-col gap-3 min-h-0">
          {/* 전사 패널 - flex-1로 남은 공간 채움 */}
          <div className="flex-1 min-h-0">
            <TranscriptPanel
              transcript={transcript}
              interimText={interimText}
              isRecording={isRecording}
            />
          </div>
          {/* KCD + DUR - 하단 고정, 최대 높이 제한 */}
          <div className="shrink-0 max-h-[45vh]">
            <DecisionPanel kcdCodes={kcdCodes} durWarnings={durWarnings} />
          </div>
        </div>

        {/* 2열: SOAP 노트 */}
        <div className="w-[45%] min-w-0">
          <SoapPanel
            soap={soap}
            isUpdated={soapUpdated}
            isRecording={isRecording}
            cds={cds}
          />
        </div>

        {/* 3열: Preset 차팅 */}
        <div className="w-[30%] min-w-0">
          <PresetPanel
            transcript={transcript}
            isRecording={isRecording}
          />
        </div>

      </div>
    </div>
  )
}
