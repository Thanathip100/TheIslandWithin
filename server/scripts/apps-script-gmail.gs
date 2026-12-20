/**
 * THE ISLAND WITHIN — Gmail sender (Google Apps Script)
 *
 * วิธีติดตั้ง (ทำครั้งเดียว ~3 นาที)
 * 1) เข้า https://script.google.com ด้วยบัญชี creatihub9@gmail.com -> New project
 * 2) ลบโค้ดตัวอย่างทิ้งทั้งหมด แล้ววางโค้ดนี้ทั้งไฟล์ -> กด Save (รูปแผ่นดิสก์)
 * 3) กด Deploy -> New deployment -> ไอคอนเฟือง -> เลือก Web app
 *      Description : island-within mail
 *      Execute as  : Me (creatihub9@gmail.com)
 *      Who has access : Anyone
 * 4) กด Deploy -> Authorize access -> เลือกบัญชี -> Advanced
 *      -> Go to ... (unsafe) -> Allow
 * 5) คัดลอก Web app URL (ลงท้ายด้วย /exec) ส่งให้ผู้ดูแลระบบ
 *
 * หมายเหตุ: บัญชี Gmail ธรรมดาส่งได้ ~100 ฉบับ/วัน
 */

// ตั้งเป็นสตริงสุ่มยาว ๆ ของคุณเอง แล้วใส่ค่าเดียวกันในตัวแปร GAS_SECRET ของ backend
// (ห้ามใช้ค่าตัวอย่างนี้ และอย่า commit ค่าจริงลงใน git)
var SECRET = 'CHANGE_ME_TO_A_LONG_RANDOM_SECRET';
var MAX_HTML_LENGTH = 200000;

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return respond({ ok: false, error: 'missing_body' });
    }

    var data = JSON.parse(e.postData.contents);

    if (String(data.secret) !== SECRET) {
      return respond({ ok: false, error: 'unauthorized' });
    }

    var to = String(data.to || '').trim();
    var subject = String(data.subject || '').trim();
    var html = String(data.html || '');
    var text = String(data.text || '');
    var fromName = String(data.fromName || 'THE ISLAND WITHIN');

    var validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to);
    if (!validEmail || !subject || !html || html.length > MAX_HTML_LENGTH) {
      return respond({ ok: false, error: 'invalid_payload' });
    }

    GmailApp.sendEmail(to, subject, text, {
      htmlBody: html,
      name: fromName
    });

    return respond({ ok: true, sent: true, to: to });
  } catch (err) {
    return respond({ ok: false, error: String(err) });
  }
}

function doGet() {
  return respond({ ok: true, service: 'island-within-gmail' });
}

function respond(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/** รันครั้งแรกเพื่อขอสิทธิ์ส่งอีเมล (ถ้าต้องการทดสอบในตัวแก้ไข) */
function authorize() {
  GmailApp.getAliases();
  return 'authorized';
}
