# Bé học tiếng Anh — BIG BEAR & APPLE

Web app học tiếng Anh cho bé tiểu học, dựa trên “100 truyện ngắn” (IELTS Fighter) và “5000 câu giao tiếp tiếng Anh thông dụng” (Talk Class). Có 2 hồ sơ **BIG BEAR** và **APPLE**, lưu lại lịch sử và quá trình học.

```
be-hoc-tieng-anh/
├── index.html        ← toàn bộ giao diện + dữ liệu bài học
├── api/progress.js   ← hàm lưu/đọc tiến độ (Vercel Function)
└── package.json
```

## Tiến độ được lưu những gì

- Truyện đã đọc và truyện đã hoàn thành phần luyện tập (kèm số sao)
- Từ bé đã chạm để tra nghĩa (bao nhiêu lần)
- Kết quả trò chơi: số câu đúng, chuỗi đúng dài nhất
- Số ngày học, chuỗi ngày học liên tiếp, biểu đồ 14 ngày
- Lịch sử học (400 hoạt động gần nhất) và bảng so sánh hai bé

Tiến độ luôn được lưu ngay trên máy (localStorage). Khi đã kết nối Upstash Redis (bước 3), tiến độ còn được đồng bộ lên mạng nên học trên điện thoại hay máy tính đều thấy cùng một tiến độ. Góc trang **Tiến độ** hiện “Đã đồng bộ” khi lưu lên mạng thành công, hoặc “Lưu trên máy này” khi chưa có kho lưu trữ.

## Deploy lên Vercel (miễn phí)

### Bước 1 — Đưa code lên GitHub
1. Tạo repository mới trên github.com (ví dụ `be-hoc-tieng-anh`).
2. Tải toàn bộ file trong thư mục này lên (nút **Add file → Upload files**, kéo thả cả thư mục `api`).

> Cách khác, không cần GitHub: cài Node.js, mở terminal trong thư mục này, chạy `npx vercel` rồi làm theo hướng dẫn (đăng nhập, Enter để nhận mặc định). Sau đó bỏ qua bước 2.

### Bước 2 — Tạo project trên Vercel
1. Đăng nhập vercel.com (gói Hobby miễn phí) bằng tài khoản GitHub.
2. **Add New… → Project** → chọn repo `be-hoc-tieng-anh` → **Import**.
3. Framework Preset để **Other**, không cần Build Command → **Deploy**.

Lúc này web đã chạy, tiến độ lưu trên từng máy.

### Bước 3 — Bật lưu tiến độ trên mạng (Upstash Redis, miễn phí)
1. Trong project trên Vercel, mở tab **Storage** → **Create Database** (hoặc **Browse Marketplace**) → chọn **Upstash for Redis** → gói **Free**.
2. Đặt tên, chọn vùng gần Việt Nam nhất (ví dụ Singapore) → **Create** → **Connect** vào project `be-hoc-tieng-anh`.
   Vercel tự thêm các biến môi trường `KV_REST_API_URL` và `KV_REST_API_TOKEN`.
3. Mở tab **Deployments** → bấm “…” ở bản mới nhất → **Redeploy**.

Mở web, chọn bé, vào **Tiến độ**: thấy chữ **Đã đồng bộ** là xong.

### (Tùy chọn) Bước 4 — Đặt mã PIN
Ai có đường link cũng có thể ghi vào tiến độ. Nếu muốn khóa lại:
**Settings → Environment Variables** → thêm `APP_PIN` = một mã số bạn chọn → **Redeploy**.
Lần đầu mở trên mỗi máy, trang **Tiến độ** sẽ hỏi mã PIN một lần rồi tự nhớ.

## Ghi chú
- Gói miễn phí của Upstash (khoảng 500.000 lệnh/tháng) dư sức cho 2 bé học hằng ngày.
- Giọng đọc dùng giọng tiếng Anh có sẵn trên trình duyệt/thiết bị; Chrome và Safari trên iPhone đọc tốt nhất.
- Muốn xóa tiến độ một bé: vào **Tiến độ** → **Xóa tiến độ của bé** (bấm 2 lần để xác nhận).
