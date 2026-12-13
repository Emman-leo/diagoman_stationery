export type StampEmailPayload = {
  order_number: string
  customer_name: string
  customer_phone: string
  stamp_type: string
  stamp_text: string | null
  size: string | null
  ink_color: string | null
  logo_url: string | null
}

export function buildStampNotificationSubject(ref: string): string {
  return `New stamp request ${ref} — Diagoman`
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function buildStampNotificationHtml(r: StampEmailPayload): string {
  const row = (label: string, value: string) =>
    `<tr><td style="padding:6px 0;color:#6b7280;">${label}</td><td style="padding:6px 0;text-align:right;">${escapeHtml(value)}</td></tr>`

  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://diagoman.org').replace(/\/$/, '')

  return `
<!DOCTYPE html>
<html>
<body style="font-family:system-ui,-apple-system,sans-serif;line-height:1.5;color:#0F2744;max-width:600px;margin:0 auto;padding:24px;">
  <h1 style="font-size:22px;margin:0 0 8px;">New stamp request</h1>
  <p style="margin:0 0 24px;color:#6b7280;">A customer submitted a custom stamp request. Call them with a quote.</p>
  <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
    <tr><td style="padding:6px 0;color:#6b7280;">Reference</td><td style="padding:6px 0;text-align:right;font-weight:700;color:#E8A020;">${escapeHtml(r.order_number)}</td></tr>
    ${row('Customer', r.customer_name)}
    <tr><td style="padding:6px 0;color:#6b7280;">Phone</td><td style="padding:6px 0;text-align:right;"><a href="tel:${escapeHtml(r.customer_phone)}">${escapeHtml(r.customer_phone)}</a></td></tr>
    ${row('Stamp type', r.stamp_type)}
    ${r.size ? row('Size', r.size) : ''}
    ${r.ink_color ? row('Ink colour', r.ink_color) : ''}
  </table>
  ${r.stamp_text ? `<h2 style="font-size:16px;margin:0 0 8px;">Stamp text</h2><pre style="background:#F5F6F8;padding:12px;border-radius:8px;font-family:inherit;white-space:pre-wrap;">${escapeHtml(r.stamp_text)}</pre>` : ''}
  ${r.logo_url ? `<p><strong>Logo / design:</strong> <a href="${escapeHtml(r.logo_url)}" style="color:#E8A020;">View uploaded file</a></p>` : ''}
  <p style="margin:32px 0 0;font-size:13px;color:#9ca3af;">
    Manage in the <a href="${base}/admin/stamps" style="color:#E8A020;">admin panel</a>.
  </p>
</body>
</html>`
}
