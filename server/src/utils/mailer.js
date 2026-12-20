const nodemailer = require('nodemailer');

// เลือกช่องทางส่งอีเมลอัตโนมัติ ตามค่าที่ตั้งไว้ (เรียงตามลำดับความสำคัญ):
//   1) BREVO_API_KEY    -> Brevo HTTP API
//   2) SMTP2GO_API_KEY  -> SMTP2GO HTTP API (ฟรี 1,000 เมล/เดือน)
//   3) GOOGLE_*         -> Gmail API ผ่าน OAuth (ส่งจากบัญชี Gmail ตรง ๆ)
//   4) GAS_WEBHOOK_URL  -> Google Apps Script (ส่งจาก Gmail โดยไม่ต้องสร้าง Cloud project)
//   5) RESEND_API_KEY   -> Resend HTTP API
//   6) SMTP_USER/SMTP_PASS -> SMTP ตรง (Gmail ฯลฯ) แต่ Railway Free/Hobby บล็อกพอร์ต 25/465/587
const brevoApiKey = String(process.env.BREVO_API_KEY || '').trim();
const smtp2goApiKey = String(process.env.SMTP2GO_API_KEY || '').trim();
const resendApiKey = String(process.env.RESEND_API_KEY || '').trim();
const googleClientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
const googleClientSecret = String(process.env.GOOGLE_CLIENT_SECRET || '').trim();
const googleRefreshToken = String(process.env.GOOGLE_REFRESH_TOKEN || '').trim();
const gmailConfigured = Boolean(googleClientId && googleClientSecret && googleRefreshToken);
const gasWebhookUrl = String(process.env.GAS_WEBHOOK_URL || '').trim();
const gasSecret = String(process.env.GAS_SECRET || '').trim();
const gasConfigured = Boolean(gasWebhookUrl && gasSecret);

const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
const smtpPort = Number(process.env.SMTP_PORT) || 465;
const smtpSecure =
  process.env.SMTP_SECURE !== undefined
    ? String(process.env.SMTP_SECURE).toLowerCase() === 'true'
    : smtpPort === 465;
const smtpUser = String(process.env.SMTP_USER || '').trim();
const smtpPass = String(process.env.SMTP_PASS || '').replace(/\s+/g, '');
const smtpConfigured = Boolean(smtpUser && smtpPass);

const senderEmail = String(process.env.MAIL_FROM || smtpUser || '').trim();
const senderName = String(process.env.MAIL_FROM_NAME || 'THE ISLAND WITHIN').trim();

const provider = brevoApiKey
  ? 'brevo'
  : smtp2goApiKey
    ? 'smtp2go'
    : gmailConfigured
      ? 'gmail'
      : gasConfigured
        ? 'gas'
        : resendApiKey
          ? 'resend'
          : smtpConfigured && senderEmail
            ? 'smtp'
            : 'none';

const configured = provider !== 'none';

let transporter = null;

function getTransporter() {
  if (!smtpConfigured) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: { user: smtpUser, pass: smtpPass },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000
    });
  }
  return transporter;
}

function isMailConfigured() {
  return configured;
}

function getMailProvider() {
  return provider;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildHtml({ code, expiresMinutes, displayName }) {
  const name = escapeHtml(displayName || 'นักผจญภัย');

  return `<!DOCTYPE html>
<html lang="th">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>รหัส OTP — THE ISLAND WITHIN</title>
  </head>
  <body style="margin:0;padding:24px 12px;background:#e8f1ec;font-family:'Trebuchet MS',Verdana,Arial,sans-serif;color:#241f1c;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;">
      <tr>
        <td style="background:#fbf1dc;border:3px solid #241f1c;border-radius:18px;padding:28px 24px 24px;box-shadow:6px 6px 0 #241f1c;">
          <p style="margin:0 0 4px;font-size:12px;letter-spacing:2px;font-weight:bold;color:#2f7f74;">FIELD NOTE · PASSWORD</p>
          <h1 style="margin:0 0 2px;font-size:24px;line-height:1.2;color:#241f1c;">THE ISLAND WITHIN</h1>
          <p style="margin:0 0 20px;font-size:13px;color:#5b524a;">ตั้งรหัสผ่านใหม่</p>

          <p style="margin:0 0 14px;font-size:15px;line-height:1.6;">สวัสดี <strong>${name}</strong>,</p>
          <p style="margin:0 0 18px;font-size:15px;line-height:1.6;">
            เราได้รับคำขอตั้งรหัสผ่านใหม่สำหรับบัญชีนี้ ใช้รหัสด้านล่างเพื่อยืนยันตัวตน
          </p>

          <div style="background:#fffdf6;border:2px dashed #241f1c;border-radius:14px;padding:18px;text-align:center;margin-bottom:18px;">
            <div style="font-size:12px;letter-spacing:2px;color:#5b524a;margin-bottom:6px;">รหัส OTP</div>
            <div style="font-size:34px;letter-spacing:10px;font-weight:bold;color:#d4533f;font-family:Consolas,'Courier New',monospace;">${code}</div>
            <div style="font-size:12px;color:#5b524a;margin-top:8px;">ใช้ได้ภายใน ${expiresMinutes} นาที</div>
          </div>

          <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#5b524a;">
            ถ้าคุณไม่ได้ขอรหัสนี้ ไม่ต้องทำอะไร รหัสผ่านเดิมยังใช้ได้ตามปกติ
          </p>
          <p style="margin:0;font-size:12px;line-height:1.6;color:#8a7f75;">
            อีเมลนี้ส่งจากระบบอัตโนมัติ กรุณาอย่าตอบกลับ
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 4px 0;text-align:center;font-size:11px;color:#5b524a;">
          © 2026 THE ISLAND WITHIN — FIELD JOURNAL OF THE INNER SELF
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function buildText({ code, expiresMinutes, displayName }) {
  return [
    `สวัสดี ${displayName || 'นักผจญภัย'},`,
    '',
    'เราได้รับคำขอตั้งรหัสผ่านใหม่สำหรับบัญชี THE ISLAND WITHIN',
    `รหัส OTP ของคุณคือ: ${code}`,
    `รหัสนี้ใช้ได้ภายใน ${expiresMinutes} นาที`,
    '',
    'ถ้าคุณไม่ได้ขอรหัสนี้ ไม่ต้องทำอะไร รหัสผ่านเดิมยังใช้ได้ตามปกติ',
    '',
    '© 2026 THE ISLAND WITHIN'
  ].join('\n');
}

async function sendViaBrevo({ to, subject, html, text }) {
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': brevoApiKey,
      'content-type': 'application/json',
      accept: 'application/json'
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent: html,
      textContent: text
    })
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Brevo ${response.status}: ${detail.slice(0, 200)}`);
  }

  return response.json().catch(() => ({}));
}

async function sendViaSmtp2go({ to, subject, html, text }) {
  const response = await fetch('https://api.smtp2go.com/v3/email/send', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      api_key: smtp2goApiKey,
      to: [to],
      sender: `${senderName} <${senderEmail}>`,
      subject,
      text_body: text,
      html_body: html
    })
  });

  const payload = await response.json().catch(() => ({}));
  const data = payload?.data || {};
  const failed = !response.ok || !data.succeeded;

  if (failed) {
    const detail = JSON.stringify(data.failures || data || payload).slice(0, 300);
    throw new Error(`SMTP2GO ${response.status}: ${detail}`);
  }

  return data;
}

function encodeMimeWord(value) {
  return `=?UTF-8?B?${Buffer.from(String(value), 'utf8').toString('base64')}?=`;
}

function wrapBase64(text) {
  return Buffer.from(text, 'utf8')
    .toString('base64')
    .replace(/(.{76})/g, '$1\r\n');
}

function buildMime({ to, subject, html, text }) {
  const boundary = `island-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return [
    `From: "${senderName}" <${senderEmail}>`,
    `To: ${to}`,
    `Subject: ${encodeMimeWord(subject)}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64(text),
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64(html),
    `--${boundary}--`,
    ''
  ].join('\r\n');
}

let gmailTokenCache = { value: '', expiresAt: 0 };

async function getGmailAccessToken() {
  if (gmailTokenCache.value && Date.now() < gmailTokenCache.expiresAt - 60000) {
    return gmailTokenCache.value;
  }

  const params = new URLSearchParams({
    client_id: googleClientId,
    client_secret: googleClientSecret,
    refresh_token: googleRefreshToken,
    grant_type: 'refresh_token'
  });

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: params
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.access_token) {
    throw new Error(`Gmail token ${response.status}: ${JSON.stringify(data).slice(0, 200)}`);
  }

  gmailTokenCache = {
    value: data.access_token,
    expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000
  };
  return gmailTokenCache.value;
}

async function sendViaGmail({ to, subject, html, text }) {
  const accessToken = await getGmailAccessToken();
  const raw = Buffer.from(buildMime({ to, subject, html, text }), 'utf8').toString('base64url');

  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'content-type': 'application/json'
    },
    body: JSON.stringify({ raw })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`Gmail ${response.status}: ${JSON.stringify(data).slice(0, 200)}`);
  }
  return data;
}

async function sendViaGas({ to, subject, html, text }) {
  const response = await fetch(gasWebhookUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      secret: gasSecret,
      to,
      subject,
      html,
      text,
      fromName: senderName
    }),
    redirect: 'follow'
  });

  // Apps Script ตอบ 302 ไปยัง googleusercontent.com — ต้องตาม redirect และตรวจว่าเป็นการส่งจริง
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.ok !== true || payload.sent !== true) {
    throw new Error(`GAS ${response.status}: ${JSON.stringify(payload).slice(0, 200)}`);
  }
  return payload;
}

async function sendViaResend({ to, subject, html, text }) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      from: `${senderName} <${senderEmail}>`,
      to: [to],
      subject,
      html,
      text
    })
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Resend ${response.status}: ${detail.slice(0, 200)}`);
  }

  return response.json().catch(() => ({}));
}

async function dispatch({ to, subject, html, text }) {
  if (!configured) {
    const error = new Error('MAIL_NOT_CONFIGURED');
    error.code = 'MAIL_NOT_CONFIGURED';
    throw error;
  }

  if (provider === 'brevo') return sendViaBrevo({ to, subject, html, text });
  if (provider === 'smtp2go') return sendViaSmtp2go({ to, subject, html, text });
  if (provider === 'gmail') return sendViaGmail({ to, subject, html, text });
  if (provider === 'gas') return sendViaGas({ to, subject, html, text });
  if (provider === 'resend') return sendViaResend({ to, subject, html, text });

  const transport = getTransporter();
  return transport.sendMail({
    from: `"${senderName}" <${senderEmail}>`,
    to,
    subject,
    text,
    html
  });
}

async function sendOtpEmail({ to, code, expiresMinutes = 10, displayName }) {
  const subject = `รหัส OTP ${code} — ตั้งรหัสผ่านใหม่ THE ISLAND WITHIN`;
  const html = buildHtml({ code, expiresMinutes, displayName });
  const text = buildText({ code, expiresMinutes, displayName });
  return dispatch({ to, subject, html, text });
}

/** ใช้ทดสอบช่องทางส่งเมล — ไม่แตะฐานข้อมูล */
async function sendTestEmail({ to, subject = 'ทดสอบการส่งอีเมล — THE ISLAND WITHIN', html, text }) {
  return dispatch({
    to,
    subject,
    html: html || `<p>อีเมลทดสอบจาก THE ISLAND WITHIN (ช่องทาง: <b>${provider}</b>)</p>`,
    text: text || `อีเมลทดสอบจาก THE ISLAND WITHIN (ช่องทาง: ${provider})`
  });
}

module.exports = { isMailConfigured, getMailProvider, sendOtpEmail, sendTestEmail };
