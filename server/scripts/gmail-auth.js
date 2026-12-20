/*
 * ขอ Refresh Token ของ Gmail API (ทำครั้งเดียว)
 *
 * ก่อนรัน ต้องมี OAuth Client ประเภท "Desktop app" จาก Google Cloud Console
 * แล้วตั้งค่า 2 ตัวนี้ (หรือส่งเป็น argument):
 *   set GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
 *   set GOOGLE_CLIENT_SECRET=xxxx
 *
 * วิธีรัน:  node scripts/gmail-auth.js
 * ผลลัพธ์: จะได้ค่า GOOGLE_REFRESH_TOKEN เอาไปใส่ใน Railway
 */
const http = require('http');
const crypto = require('crypto');
const { exec } = require('child_process');

const PORT = Number(process.env.OAUTH_PORT) || 53682;
const REDIRECT_URI = `http://localhost:${PORT}`;
const SCOPES = ['https://www.googleapis.com/auth/gmail.send'];

const clientId = (process.env.GOOGLE_CLIENT_ID || process.argv[2] || '').trim();
const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || process.argv[3] || '').trim();

if (!clientId || !clientSecret) {
  console.error('\nยังไม่ได้ตั้งค่า GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET');
  console.error('ตัวอย่าง:');
  console.error('  $env:GOOGLE_CLIENT_ID="123-abc.apps.googleusercontent.com"');
  console.error('  $env:GOOGLE_CLIENT_SECRET="GOCSPX-xxxx"');
  console.error('  node scripts/gmail-auth.js\n');
  process.exit(1);
}

const state = crypto.randomBytes(16).toString('hex');

const authUrl =
  'https://accounts.google.com/o/oauth2/v2/auth?' +
  new URLSearchParams({
    client_id: clientId,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    scope: SCOPES.join(' '),
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: 'true',
    state
  }).toString();

function openBrowser(url) {
  const command =
    process.platform === 'win32'
      ? `start "" "${url}"`
      : process.platform === 'darwin'
        ? `open "${url}"`
        : `xdg-open "${url}"`;
  exec(command, () => {});
}

async function exchangeCode(code) {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: REDIRECT_URI,
      grant_type: 'authorization_code'
    })
  });
  return { ok: response.ok, status: response.status, data: await response.json().catch(() => ({})) };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, REDIRECT_URI);

  if (url.pathname !== '/' && url.pathname !== '/oauth2callback') {
    res.writeHead(404).end('not found');
    return;
  }

  const error = url.searchParams.get('error');
  const code = url.searchParams.get('code');
  const returnedState = url.searchParams.get('state');

  if (error) {
    res.writeHead(400, { 'content-type': 'text/html; charset=utf-8' });
    res.end(`<h1>ปฏิเสธการเข้าถึง</h1><p>${error}</p>`);
    console.error('Google ตอบกลับ error:', error);
    server.close();
    process.exitCode = 1;
    return;
  }

  if (!code || returnedState !== state) {
    res.writeHead(400, { 'content-type': 'text/html; charset=utf-8' });
    res.end('<h1>ค่า state ไม่ตรงกัน</h1><p>กรุณารันใหม่</p>');
    server.close();
    process.exitCode = 1;
    return;
  }

  try {
    const result = await exchangeCode(code);
    if (!result.ok || !result.data.refresh_token) {
      throw new Error(`${result.status} ${JSON.stringify(result.data).slice(0, 300)}`);
    }

    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(
      '<h1>เชื่อมต่อสำเร็จ</h1><p>กลับไปที่หน้าต่างเทอร์มินัลเพื่อคัดลอกค่า GOOGLE_REFRESH_TOKEN</p>'
    );

    console.log('\n=== สำเร็จ! คัดลอกค่าด้านล่างไปใส่ Railway ===');
    console.log(`GOOGLE_CLIENT_ID=${clientId}`);
    console.log(`GOOGLE_CLIENT_SECRET=${clientSecret}`);
    console.log(`GOOGLE_REFRESH_TOKEN=${result.data.refresh_token}`);
    console.log('MAIL_FROM=creatihub9@gmail.com\n');
    server.close();
  } catch (err) {
    console.error('แลก token ไม่สำเร็จ:', err.message);
    res.writeHead(500, { 'content-type': 'text/html; charset=utf-8' });
    res.end('<h1>แลก token ไม่สำเร็จ</h1>');
    server.close();
    process.exitCode = 1;
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('\n1) เปิดลิงก์นี้ในเบราว์เซอร์ (จะเปิดให้อัตโนมัติ):');
  console.log(authUrl);
  console.log('\n2) ล็อกอินด้วย creatihub9@gmail.com แล้วกด Allow');
  console.log('3) รอสักครู่ ค่า GOOGLE_REFRESH_TOKEN จะแสดงในหน้าต่างนี้\n');
  openBrowser(authUrl);
});
