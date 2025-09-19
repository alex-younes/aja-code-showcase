import nodemailer from 'nodemailer'

export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ ok: false, error: 'Method not allowed' }) }
  }

  let payload
  try {
    payload = JSON.parse(event.body || '{}')
  } catch {
    return { statusCode: 400, body: JSON.stringify({ ok: false, error: 'Invalid JSON' }) }
  }

  const { name, email, subject, message } = payload || {}
  if (!name || !email || !subject || !message) {
    return { statusCode: 400, body: JSON.stringify({ ok: false, error: 'Missing fields' }) }
  }

  try {
    const smtpHost = process.env.SMTP_HOST || 'smtp.office365.com'
    const smtpPort = Number(process.env.SMTP_PORT || 587)
    const smtpSecure = String(process.env.SMTP_SECURE || 'false') === 'true'
    const smtpRequireTLS = String(process.env.SMTP_REQUIRE_TLS ?? 'true') !== 'false'
    const smtpAuthMethod = process.env.SMTP_AUTH_METHOD || 'LOGIN'
    const smtpUser = process.env.SMTP_USER || process.env.OUTLOOK_USER
    const smtpPass = process.env.SMTP_PASS || process.env.OUTLOOK_PASS

    console.log('Creating transporter...', { host: smtpHost, port: smtpPort, secure: smtpSecure, requireTLS: smtpRequireTLS, authMethod: smtpAuthMethod })
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      requireTLS: smtpRequireTLS,
      authMethod: smtpAuthMethod,
      auth: { user: smtpUser, pass: smtpPass },
    })

    // Verify connection configuration first so we get descriptive errors
    console.log('Verifying SMTP configuration...')
    await transporter.verify()

    console.log('Sending email...')
    const mailTo = String(process.env.MAIL_TO || smtpUser || '').split(',').map(s => s.trim()).filter(Boolean)
    console.log('Email envelope', { from: process.env.MAIL_FROM || `AJA Website <${smtpUser}>`, to: mailTo })
    await transporter.sendMail({
      from: process.env.MAIL_FROM || `AJA Website <${smtpUser}>`,
      to: mailTo,
      replyTo: email,
      subject: `[AJA Contact] ${subject}`,
      text: `From: ${name} <${email}>\n\n${message}`,
      html: `<p><strong>From:</strong> ${name} &lt;${email}&gt;</p><p>${String(message).replace(/\n/g, '<br/>')}</p>`,
    })

    console.log('Email sent successfully')
    return { statusCode: 200, body: JSON.stringify({ ok: true }) }
  } catch (err) {
    console.error('Email error:', err)
    return { statusCode: 500, body: JSON.stringify({ ok: false, error: err.message || 'Email failed' }) }
  }
}


