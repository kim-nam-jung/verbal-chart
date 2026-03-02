import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const id = process.env.NEXT_PUBLIC_FORMSPREE_ID
    if (!id) { console.log('문의:', body); return NextResponse.json({ success: true }) }

    const res = await fetch(`https://formspree.io/f/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!res.ok) throw new Error('전송 실패')
    return NextResponse.json({ success: true })
  } catch (e) {
    return NextResponse.json({ error: '전송 실패' }, { status: 500 })
  }
}
