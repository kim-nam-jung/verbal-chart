'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { useAdaptiveDebounce } from '@/lib/adaptiveDebounce'
import type { SoapNote, DurWarning, KcdCode } from '@/types'
import TranscriptPanel from './TranscriptPanel'
import SoapPanel from './SoapPanel'
import DecisionPanel from './DecisionPanel'
import ChartHeader from './ChartHeader'

const emptySoap: SoapNote = { subjective: '', objective: '', assessment: '', plan: '' }
const emptyChecklist = { missing_history: [], missing_exam: [], missing_tests: [], drug_concerns: [] }

export default function ChartRoom({ userName }: { userName: string }) {
  const [isRecording, setIsRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [interimText, setInterimText] = useState('')
  const [soap, setSoap] = useState<SoapNote>(emptySoap)
  const [checklist, setChecklist] = useState(emptyChecklist)
  const [durWarnings, setDurWarnings] = useState<DurWarning[]>([])
  const [kcdCodes, setKcdCodes] = useState<KcdCode[]>([])
  const [soapUpdated, setSoapUpdated] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [transcribeError, setTranscribeError] = useState(false)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const headerChunkRef = useRef<Blob | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const mimeTypeRef = useRef<string>('audio/webm')
  const isTranscribingRef = useRef(false)
  const failCountRef = useRef(0)
  const { debounce, cancel } = useAdaptiveDebounce()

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
      if (soapData.checklist) setChecklist(soapData.checklist)
      if (durData.warnings) setDurWarnings(durData.warnings)
      if (kcdData.codes) setKcdCodes(kcdData.codes)
    } catch { /* silent */ } finally {
      setIsProcessing(false)
    }
  }

  const getSupportedMimeType = () => {
    const types = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/ogg',
      'audio/mp4',
    ]
    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) return type
    }
    return ''
  }

  const sendAudioChunk = async (chunks: Blob[], mimeType: string) => {
    if (chunks.length === 0) return
    if (isTranscribingRef.current) return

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
      }
    } catch {
      failCountRef.current += 1
      if (failCountRef.current >= 3) setTranscribeError(true)
    } finally {
      isTranscribingRef.current = false
    }
  }

  const startRecording = async () => {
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
      }, 10000)

      mediaRecorderRef.current = recorder
      setIsRecording(true)
      setTranscript('')
      setSoap(emptySoap)
      setChecklist(emptyChecklist)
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
  }

  const copyAll = useCallback(() => {
    const soapText = `[S] ${soap.subjective}\n[O] ${soap.objective}\n[A] ${soap.assessment}\n[P] ${soap.plan}`
    const kcdText = kcdCodes.map(k => `${k.code} ${k.name}`).join(', ')
    navigator.clipboard.writeText(`${soapText}\n\n[KCD] ${kcdText}`)
  }, [soap, kcdCodes])

  const reset = () => {
    setTranscript('')
    setInterimText('')
    setSoap(emptySoap)
    setChecklist(emptyChecklist)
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
        onStart={startRecording}
        onStop={stopRecording}
        onReset={reset}
        onCopyAll={copyAll}
      />
      {transcribeError && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2 text-xs text-red-600 flex items-center gap-2">
          ⚠️ 음성 인식에 문제가 발생했습니다. 녹음을 중지 후 다시 시작해주세요.
        </div>
      )}
      <div className="flex-1 flex gap-3 p-3 min-h-0">
        <div className="w-[25%] min-w-0">
          <TranscriptPanel transcript={transcript} interimText={interimText} isRecording={isRecording} />
        </div>
        <div className="w-[50%] min-w-0">
          <SoapPanel soap={soap} isUpdated={soapUpdated} isRecording={isRecording} checklist={checklist} />
        </div>
        <div className="w-[25%] min-w-0">
          <DecisionPanel kcdCodes={kcdCodes} durWarnings={durWarnings} />
        </div>
      </div>
    </div>
  )
}
