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

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'Chưa cấu hình GEMINI_API_KEY trên Vercel. Vui lòng xem file HUONG_DAN_DEPLOY_VERCEL.md.'
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const { mode } = body;

    const models = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];

    async function callGemini(payload) {
      let lastError = null;
      for (const model of models) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (response.status === 429) {
          return { rateLimited: true };
        }

        const data = await response.json();
        if (response.ok && data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
          return { ok: true, text: data.candidates[0].content.parts[0].text };
        }
        lastError = data?.error?.message || `Lỗi HTTP ${response.status}`;
      }
      return { ok: false, error: lastError || 'Không thể kết nối tới Gemini API.' };
    }

    // CHẾ ĐỘ 1: CHẤM TỰ LUẬN NGẮN PHẦN III
    if (mode === 'grade') {
      const { question, sample, studentAnswer } = body;
      if (!studentAnswer || !studentAnswer.trim()) {
        return res.status(200).json({
          score: 0,
          comment: 'Bạn chưa nhập câu trả lời cho câu hỏi này.'
        });
      }

      const prompt = `Bạn là giáo viên Vật lí 11 chuyên đánh giá tư duy phản biện của học sinh THPT.
Hãy chấm câu trả lời ngắn của học sinh dựa trên câu hỏi và gợi ý đáp án chuẩn dưới đây.

Câu hỏi: ${question}
Đáp án chuẩn tham khảo: ${sample}
Câu trả lời của học sinh: ${studentAnswer}

Quy tắc chấm điểm (thang 0 hoặc 1):
- Cho 1 điểm nếu học sinh trả lời đúng bản chất vật lí hoặc nêu được ý chính cốt lõi (không cần giống từng chữ với đáp án mẫu).
- Cho 0 điểm nếu học sinh trả lời sai bản chất, lạc đề, quá mơ hồ hoặc chỉ nói "đúng/sai" mà không giải thích lí do vật lí.

Trả về DUY NHẤT một đối tượng JSON hợp lệ theo mẫu sau (không thêm markdown, không thêm giải thích ngoài JSON):
{"score": 1, "comment": "Nhận xét ngắn gọn 2-3 câu bằng tiếng Việt, chỉ rõ điểm đúng và gợi ý cải thiện lập luận phản biện nếu cần."}`;

      const result = await callGemini({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json'
        }
      });

      if (result.rateLimited) {
        return res.status(429).json({ error: 'API miễn phí đang tạm giới hạn lượt gọi. Vui lòng đợi 10–15 giây rồi bấm chấm lại.' });
      }
      if (!result.ok) {
        return res.status(502).json({ error: result.error });
      }

      try {
        const cleanJson = result.text.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(cleanJson);
        return res.status(200).json({
          score: parsed.score === 1 ? 1 : 0,
          comment: parsed.comment || 'Đã chấm xong.'
        });
      } catch (parseErr) {
        return res.status(200).json({
          score: result.text.includes('"score": 1') || result.text.includes('"score":1') ? 1 : 0,
          comment: result.text.trim()
        });
      }
    }

    // CHẾ ĐỘ 2: ĐỐI THOẠI PHẢN BIỆN TRỰC TIẾP TRONG KHO 156 VÍ DỤ
    if (mode === 'chat') {
      const { systemPrompt, history = [], message } = body;
      if (!message || !message.trim()) {
        return res.status(400).json({ error: 'Nội dung tin nhắn không được để trống.' });
      }

      const contents = [];
      for (const turn of history.slice(-10)) {
        contents.push({
          role: turn.role === 'model' ? 'model' : 'user',
          parts: [{ text: String(turn.text || '') }]
        });
      }
      contents.push({ role: 'user', parts: [{ text: message }] });

      const result = await callGemini({
        system_instruction: {
          parts: [{ text: systemPrompt || 'Bạn là trợ lí học tập môn Vật lí 11 giúp học sinh rèn tư duy phản biện. Trả lời ngắn gọn, rõ ràng bằng tiếng Việt, không giải hộ trọn gói mà đặt câu hỏi gợi mở.' }]
        },
        contents,
        generationConfig: {
          temperature: 0.65,
          maxOutputTokens: 700
        }
      });

      if (result.rateLimited) {
        return res.status(429).json({ error: 'API miễn phí đang tạm giới hạn lượt gọi. Vui lòng đợi 10–15 giây rồi gửi lại.' });
      }
      if (!result.ok) {
        return res.status(502).json({ error: result.error });
      }

      return res.status(200).json({ reply: result.text });
    }

    return res.status(400).json({ error: 'Chế độ xử lí (mode) không hợp lệ.' });
  } catch (err) {
    return res.status(500).json({ error: 'Lỗi máy chủ trung gian: ' + err.message });
  }
};
