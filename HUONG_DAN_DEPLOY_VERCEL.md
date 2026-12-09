# HƯỚNG DẪN ĐƯA TRANG WEB LÊN VERCEL & KÍCH HOẠT GEMINI AI MIỄN PHÍ

Thư mục này đã cấu hình sẵn **Cách 2 (Serverless Function trên Vercel)** để giấu kín `GEMINI_API_KEY` ở phía máy chủ. Học sinh chỉ cần mở đường link trang web trên điện thoại hoặc máy tính là dùng được ngay AI chấm tự luận và đối thoại phản biện, không cần đăng nhập hay nhập API Key.

---

## Cấu trúc thư mục dự án
- `index.html` — Giao diện sổ tay vẽ tay hoàn chỉnh (Khảo sát AI, 2 đề kiểm tra Chương I–II & Chương III–IV, 6 giải pháp – Rubric – lộ trình 8 tuần, Kho 4 chương – 26 bài – 156 ví dụ kèm khung chat AI trực tiếp).
- `api/gemini.js` — Hàm trung gian (Serverless Function) gọi Gemini API bảo mật.
- `vercel.json` — Cấu hình thời gian xử lí cho hàm AI trên Vercel.

---

## 4 bước triển khai miễn phí (chỉ mất khoảng 5 phút)

### Bước 1: Tạo Gemini API Key miễn phí
1. Truy cập **Google AI Studio**: https://aistudio.google.com/apikey
2. Đăng nhập bằng tài khoản Google (Gmail).
3. Nhấn **Create API key** → chọn tạo trong dự án mới → sao chép chuỗi khóa (bắt đầu bằng `AIza...`) và lưu tạm ra Notepad.
   *(Không dán khóa này vào code HTML hay chia sẻ công khai).*

### Bước 2: Đưa thư mục dự án lên GitHub
1. Đăng nhập https://github.com (tạo tài khoản miễn phí nếu chưa có).
2. Bấm dấu **+** góc trên bên phải → chọn **New repository**, đặt tên (ví dụ `so-tay-phan-bien-vat-li-11`), để chế độ **Private** hoặc **Public** đều được → bấm **Create repository**.
3. Nhấn dòng **uploading an existing file**, kéo thả toàn bộ các file trong thư mục đã giải nén (`index.html`, `vercel.json`, và thư mục `api` chứa `gemini.js`) vào → bấm **Commit changes**.
   *(Lưu ý: đảm bảo file `gemini.js` nằm đúng trong thư mục `api/gemini.js`).*

### Bước 3: Kết nối với Vercel và gắn `GEMINI_API_KEY`
1. Truy cập https://vercel.com và đăng nhập bằng tài khoản GitHub vừa dùng.
2. Nhấn **Add New... → Project** → chọn repository `so-tay-phan-bien-vat-li-11` → bấm **Import**.
3. Tại màn hình cấu hình trước khi Deploy, mở mục **Environment Variables**:
   - Ô **Name (Key):** nhập chính xác là `GEMINI_API_KEY`
   - Ô **Value:** dán chuỗi API Key `AIza...` đã lấy ở Bước 1.
   - Bấm **Add**.
4. Nhấn **Deploy** và đợi khoảng 20–30 giây.

### Bước 4: Nhận đường link và chạy thử
- Sau khi Deploy xong, Vercel sẽ cấp cho bạn một đường link miễn phí dạng:
  `https://so-tay-phan-bien-vat-li-11.vercel.app`
- Mở link, vào **Tab 1** thử viết 1 câu tự luận Phần III rồi bấm **Chấm tự luận bằng Gemini AI**, hoặc sang **Tab 3** bấm **Thực hành đối thoại trực tiếp với AI** để kiểm tra.

---

## Lưu ý khi sử dụng thực nghiệm tại trường
- Gói miễn phí của Google AI Studio giới hạn số lượt gọi trong cùng một phút. Nếu cả lớp 40 học sinh bấm nút chấm AI cùng một lúc có thể gặp thông báo chờ 10–15 giây — chỉ cần bấm lại là được.
- Khi cần cập nhật API Key mới sau này: vào dự án trên Vercel → **Settings → Environment Variables** → sửa giá trị `GEMINI_API_KEY` → sang tab **Deployments** chọn **Redeploy**.
