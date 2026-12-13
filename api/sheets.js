module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Chỉ hỗ trợ phương thức POST.' });
  }

  const webhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL;
  if (!webhookUrl) {
    return res.status(501).json({
      error: 'Chưa cấu hình biến môi trường GOOGLE_SHEET_WEBHOOK_URL trên Vercel. Bạn vẫn có thể tải file CSV về máy hoặc xem hướng dẫn nối Google Sheets trong file HUONG_DAN_DEPLOY_VERCEL.md.'
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      redirect: 'follow'
    });

    const text = await response.text();
    if (!response.ok) {
      return res.status(502).json({ error: `Google Sheets trả về lỗi HTTP ${response.status}.` });
    }

    return res.status(200).json({ ok: true, message: 'Đã lưu kết quả thành công lên Google Sheets!', raw: text.slice(0, 200) });
  } catch (err) {
    return res.status(500).json({ error: 'Lỗi khi gửi dữ liệu lên Google Sheets: ' + err.message });
  }
};
