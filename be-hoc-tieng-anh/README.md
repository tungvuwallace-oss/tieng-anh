# Bé học tiếng Anh — app cho iPad và máy tính bảng Android

Đây là ứng dụng web cài được (PWA): cài lên màn hình chính, mở toàn màn hình như app thường, **dùng được khi không có mạng** sau lần mở đầu tiên. Có 2 hồ sơ **BIG BEAR** và **APPLE**, mỗi bé có tiến độ riêng.

## Hai phần của app

**1. Lý thuyết**
- 100 truyện ngắn: nghe giọng đọc (18 truyện có file ghi âm thật, các truyện khác dùng giọng có sẵn trên máy), chạm từ để xem nghĩa, mẫu câu, ngữ pháp, từ vựng, câu giao tiếp.
- Ngữ pháp (16 chủ điểm), Từ vựng theo 13 chủ đề (thẻ lật), Câu giao tiếp (12 chủ đề).

**2. Luyện tập bằng bút cảm ứng** (Apple Pencil, bút Android, hoặc ngón tay)

| Dạng bài | Bé làm gì | Máy chấm thế nào |
|---|---|---|
| Tô chữ cái | Tô chữ hoa, chữ thường và một từ mẫu (A–Z) | Độ phủ kín chữ mẫu và không tô ra ngoài |
| Tô từ vựng | Tô theo chữ mẫu chấm mờ trên 4 dòng kẻ | Như trên |
| Nối từ với nghĩa | Kẻ đường từ từ tiếng Anh sang nghĩa tiếng Việt | Đúng cặp nào hiện xanh ngay |
| Khoanh đáp án đúng | Đọc câu, khoanh tròn từ còn thiếu | Nhận vòng khoanh (hoặc gạch/đánh dấu lên đáp án) |
| Nghe và khoanh | Nghe từ, khoanh đúng chữ | Như trên |
| Nghe và viết từ | Nghe câu, viết từ còn thiếu, mỗi ô một chữ cái | Nhận dạng từng chữ cái viết tay, ô sai hiện đỏ kèm chữ đúng |
| Chép câu | Tô cả câu ngắn trong truyện | Như tô chữ |

Mỗi truyện có một bộ 6 bài (18 sao). Luyện theo dạng bài thì 5 câu mỗi lượt.
Khi app nhận ra bút cảm ứng, chạm tay sẽ tự động không vẽ nữa (tì tay lên màn hình thoải mái). Muốn chắc chắn, vào **Tiến độ → Cài đặt → Chỉ nhận bút cảm ứng**. Trong Cài đặt còn chỉnh được độ to nét và màu mực.

> Chấm chữ viết tay là chấm gần đúng, chạy ngay trên máy, không gửi dữ liệu đi đâu. Nếu máy chấm sai, người lớn bấm **"Người lớn xác nhận bé viết đúng"**.

## Cài lên máy

1. Đưa app lên Vercel (xem phần dưới) để có đường link, ví dụ `https://be-hoc-tieng-anh.vercel.app`.
2. **iPad:** mở link bằng **Safari** → nút **Chia sẻ** → **Thêm vào MH chính** → **Thêm**.
3. **Máy tính bảng Android:** mở link bằng **Chrome** → **⋮** → **Cài đặt ứng dụng** (hoặc **Thêm vào màn hình chính**).
4. Mở app một lần khi có mạng, đợi khoảng nửa phút. Vào **Tiến độ → Cài đặt**: thấy dòng **"Sẵn sàng dùng không cần mạng"** là xong. Từ đó tắt Wi‑Fi vẫn học được.

Khi không có mạng, tiến độ lưu trên máy. Có mạng lại thì tự đồng bộ (nếu đã bật Upstash ở bước 3 dưới đây).
Giọng đọc của các truyện chưa có file ghi âm dùng giọng tiếng Anh có sẵn trên máy. iPad có sẵn giọng này. Trên Android, nếu không nghe thấy gì khi offline, vào **Cài đặt → Hệ thống → Ngôn ngữ → Chuyển văn bản thành giọng nói** và tải giọng English (US).

## Đưa lên Vercel (miễn phí)

```
be-hoc-tieng-anh/
├── index.html, app.js, practice.js, data.js   ← giao diện + nội dung
├── sw.js                                      ← lưu app trên máy để chạy offline (tạo bằng build.py)
├── manifest.json, icons/                      ← để cài như app
├── fonts/                                     ← phông chữ tập viết (Comic Relief, giấy phép OFL)
├── audio/                                     ← 18 file ghi âm truyện 1–13, 15–19
└── api/progress.js                            ← đồng bộ tiến độ (tùy chọn)
```

1. Tải cả thư mục lên một repository GitHub (hoặc chạy `npx vercel` trong thư mục).
2. Vercel → **Add New → Project** → chọn repo → Framework **Other** → **Deploy**.
3. (Tùy chọn, để 2 máy cùng thấy tiến độ) Tab **Storage** → **Upstash for Redis** (Free) → **Connect** vào project → **Redeploy**.
4. (Tùy chọn) Thêm biến `APP_PIN` để khóa đồng bộ bằng mã PIN.

Nếu đã deploy bản cũ, chỉ cần thay toàn bộ file bằng bản này. Các máy đã cài sẽ tự cập nhật ở lần mở có mạng tiếp theo.

## Khi sửa nội dung
Sửa xong bất kỳ file nào thì chạy `python3 build.py` để tạo lại `sw.js`. Phiên bản trong `sw.js` đổi theo, nhờ vậy các máy đã cài biết mà tải bản mới.

## Muốn đưa lên App Store / Google Play?
Bản PWA này cài trực tiếp từ trình duyệt, không cần qua cửa hàng. Nếu sau này muốn có file cài `.ipa`/`.apk` thật, có thể bọc nguyên thư mục này bằng **Capacitor** (cần máy Mac có Xcode cho iPad, Android Studio cho Android, và tài khoản nhà phát triển của từng cửa hàng).
