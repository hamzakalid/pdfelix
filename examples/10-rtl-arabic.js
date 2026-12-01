/**
 * 10 - Right-to-left documents (Arabic / Hebrew / Persian / Urdu).
 * Run: node examples/10-rtl-arabic.js
 *
 * Tip: on Linux servers install Arabic fonts (e.g. `apt-get install fonts-noto-core fonts-kacst`)
 * or load a web font such as "Noto Naskh Arabic" / "Cairo" / "Tajawal" in your HTML.
 */
const { toFile } = require('@hamzakhaled/pdfelix');
const path = require('path');

const html = `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>تقرير شهري</title>
  <style>
    body { font-family: "Noto Naskh Arabic", "Noto Sans Arabic", "Geeza Pro", Tahoma, sans-serif; font-size: 15px; line-height: 1.9; }
    h1 { color: #065f46; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #d1d5db; padding: 8px; text-align: right; }
    th { background: #ecfdf5; }
  </style>
</head>
<body>
  <h1>التقرير الشهري — نوفمبر ٢٠٢٦</h1>
  <p>تم إنشاء هذا الملف باستخدام مكتبة <b>pdfelix</b> مع دعم كامل للغة العربية والاتجاه من اليمين إلى اليسار.</p>
  <table>
    <thead><tr><th>البند</th><th>الكمية</th><th>المبلغ (ريال)</th></tr></thead>
    <tbody>
      <tr><td>إيجار</td><td>١</td><td>١٢٬٠٠٠</td></tr>
      <tr><td>صيانة</td><td>٣</td><td>٢٬٤٥٠</td></tr>
      <tr><td>خدمات</td><td>٢</td><td>٨٠٠</td></tr>
    </tbody>
  </table>
</body>
</html>`;

(async () => {
  await toFile(html, path.join(__dirname, 'output/10-arabic.pdf'), {
    direction: 'rtl', // also flips header/footer columns
    header: { right: '{{title}}', left: '{{date}}' },
    footer: { center: 'صفحة {{page}} من {{pages}}' },
    metadata: { language: 'ar-SA', author: 'شركة المثال' },
  });
  console.log('✔ output/10-arabic.pdf');
})();
