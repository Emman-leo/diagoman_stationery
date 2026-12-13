import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import {
  buildStampNotificationHtml,
  buildStampNotificationSubject,
  type StampEmailPayload,
} from '@/lib/emails/stamp-request-notification'
import { createAdminSupabaseClient } from '@/lib/supabase/admin'

export async function POST(request: Request) {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL
  const resendKey = process.env.RESEND_API_KEY
  const fromEmail = process.env.RESEND_FROM_EMAIL ?? 'Diagoman <onboarding@resend.dev>'

  if (!adminEmail || !resendKey) {
    return NextResponse.json({ error: 'Email notifications are not configured' }, { status: 503 })
  }

  let body: { requestId?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (!body.requestId || typeof body.requestId !== 'string') {
    return NextResponse.json({ error: 'requestId is required' }, { status: 400 })
  }

  const supabase = createAdminSupabaseClient()
  if (!supabase) {
    return NextResponse.json({ error: 'Server configuration incomplete' }, { status: 503 })
  }

  const { data, error } = await supabase
    .from('stamp_requests')
    .select('order_number, customer_name, customer_phone, stamp_type, stamp_text, size, ink_color, logo_url')
    .eq('id', body.requestId)
    .maybeSingle()

  if (error || !data) {
    return NextResponse.json({ error: 'Request not found' }, { status: 404 })
  }

  const payload = data as StampEmailPayload
  const resend = new Resend(resendKey)
  const { error: sendError } = await resend.emails.send({
    from: fromEmail,
    to: [adminEmail],
    subject: buildStampNotificationSubject(payload.order_number),
    html: buildStampNotificationHtml(payload),
  })

  if (sendError) {
    console.error('Resend error:', sendError)
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
