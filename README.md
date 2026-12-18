# PHỦI7 — Nền tảng Kết nối, Leo Rank & Đặt Sân Bóng Đá Sân 7 Việt Nam

**PHỦI7** là ứng dụng web Mobile-First "tất cả trong một" dành cho cộng đồng **bóng đá sân 7 (bóng đá phủi)** và **chủ cụm sân bóng tại Việt Nam**, tập trung giải quyết 3 trụ cột:

1. **Viral Loop (Tự lan tỏa):** Thẻ cầu thủ chuẩn **FIFA Online / FC Online** đa tầng chi tiết theo Rank, tải ảnh chân dung thật, bình chọn MVP 30 giây và xuất ảnh **Story 9:16 (PNG)** để chia sẻ lên Zalo / Facebook.
2. **Trust & Fairness (Uy tín & Cân sức):** Hệ thống **Leo Rank (Elo)** 6 bậc cho CLB, 3 luật chống gian lận (Anti-Cheat), phạt hủy kèo sát giờ `< 6h` và chế tài xử phạt người đá ké bùng tiền sân.
3. **1-Tap Frictionless UX (Ít rào cản):** Chia sẻ link điểm danh chuẩn nhóm Zalo (`Đi / Nghỉ`), quét sân GPS `2–10 km` kèm **khóa chéo Sân 7 ↔ Sân 11**, và chia tiền sân + tạo mã **VietQR** sau trận theo 9 loại kèo phủi Việt Nam.

---

## Tính năng cốt lõi đã triển khai

### 1. Thẻ Cầu Thủ FIFA Online & Xuất Story 9:16 (`/`)
- Hiển thị **OVR (40–99)** tính theo trọng số từng vị trí (`GK`, `CB`, `W`, `CM`, `ST`) và **6 chỉ số cốt lõi**: `ATT` (Săn bàn), `FRM` (Phong độ 5 trận), `ATTN` (Chuyên cần), `FAIR` (Uy tín), `IMP` (Ảnh hưởng), `CLU` (Bản lĩnh).
- **6 bậc Rank & Logo riêng:** Đồng, Bạc, Vàng, Bạch Kim, Kim Cương (Quả bóng theo Rank) và **Cao Thủ / Huyền Thoại (Cúp Vàng Vô Địch)**.
- **Tùy biến cá nhân:** Chọn mẫu khung/nền FO4 mở khóa theo Rank, chế độ xem thử 6 bậc Rank, **tải ảnh cá nhân từ máy lên thẻ**, và xuất ảnh **Story 9:16** (cả Thẻ cầu thủ lẫn Poster Tỷ số + MVP).

### 2. Hệ thống Leo Rank CLB & Anti-Cheat (`src/core/`)
- **6 bậc Rank:** Đồng (`< 1000`), Bạc (`1000–1299`), Vàng (`1300–1599`), Bạch Kim (`1600–1899`), Kim Cương (`1900–2199`), Cao Thủ (`>= 2200`).
- **Công thức Elo:** Ngang cơ (`+20 / +2 / -15`), gặp đội mạnh hơn (`+30 / +8 / -8`), gặp đội yếu hơn (`+10 / -5 / -25`); hệ số Giao hữu `x1.0` / Giải đấu chính thức `x1.5`; nén điểm reset mùa mỗi 3 tháng.
- **Luật Anti-Cheat:**
  1. Chỉ tính Rank khi cả 2 đội có tối thiểu **7 cầu thủ `GOING`** và không có cầu thủ đá cho cả 2 đội trong cùng 1 trận.
  2. Tối đa **2 trận Rank/tháng** giữa cùng 1 cặp CLB.
  3. Hủy kèo trong vòng **6 giờ** trước giờ bóng lăn bị **-25 Elo** và gắn **cảnh báo đỏ 14 ngày**.
  4. **Chế tài bùng tiền đá ké:** Người ngoài nhận slot mà trốn đóng tiền bị **-15 `FAIR`**, **-10 `ATTN`**, gắn cảnh báo nợ tiền sân và **khóa nhận slot đá ké 30 ngày**.

### 3. Quản lý Đa CLB & Gọi Người Ngoài (`/clubs`)
- **1 tài khoản SĐT — Nhiều FC:** Một cầu thủ có thể tham gia nhiều đội bóng khác nhau và chuyển CLB đang đại diện ngay trên Header.
- **1 Đội trưởng (`CAPTAIN`) duy nhất & Mã mời OTP:** Gia nhập FC mới cần nhập **Mã OTP 6 số ngẫu nhiên** do Đội trưởng/người mời cấp. Đội trưởng có quyền thêm thành viên (theo SĐT), sa thải thành viên, chuyển băng Đội trưởng và tạo mới/copy mã OTP.
- **Gọi người ngoài (Đá ké / Bắt gôn):** Đăng tin tìm người thiếu theo vị trí (`GK - Miễn phí bắt gôn`, `CB`, `CM`, `W`, `ST`), nhận slot 1 chạm (tự ghi danh `GOING` vào trận) và đối soát **`Đã đóng` / `Báo bùng tiền`**.

### 4. Ghép đối, Điểm danh & Chia tiền VietQR sau trận (`/matches`, `/matches/[id]`)
- **9 loại kèo phủi Việt Nam:** `50-50`, `60-40`, `70-30`, `80-20`, `3-4-5` (Thắng 3/8 · Hòa 4/8 · Thua 5/8), `2-3-4` (Thắng 2/6 · Hòa 3/6 · Thua 4/6), `WINNER_FREE` (Thua trả hết), `HOST_PAYS` (Chủ nhà mời), `WATER` (Kèo nước).
- Bộ lọc Quận, loại kèo và **Dropdown Rank có Logo từng bậc**.
- **Trước trận:** Điểm danh 1 chạm (`Tôi Đi / Xin Nghỉ`), copy tin nhắn + link chuẩn nhóm Zalo, cảnh báo thiếu quân `< 7` để gọi người ngoài.
- **Sau trận:** Nhập tỷ số + tiền sân thực tế (xác nhận 2 chiều / tự chốt sau 24h), tự chia tiền đầu người làm tròn lên `5.000đ` (phần dư vào quỹ đội), sinh mã **VietQR (`img.vietqr.io`)**, Vote **MVP & Tag kỹ năng 30s**, chấm **Fair-play (1–5 sao)** và xuất Poster tỷ số.

### 5. Quét sân GPS (2–10km) & Cổng Chủ Sân (`/venues`, `/owner`)
- **9 khung giờ chuẩn sân 7 VN (`05:30–23:30`):** `05:30–07:00`, `07:00–08:30`, `08:30–10:00`, `14:30–16:00`, `16:00–17:30`, `17:30–19:00`, `19:00–20:30`, `20:30–22:00`, `22:00–23:30`.
- **Khóa chéo Sân 7 ↔ Sân 11:** Đặt Sân 11 tự khóa các Sân 7 con; đặt Sân 7 tự khóa Sân 11 tổng; hỗ trợ **khung giờ cố định chỉ nhận Sân 11**.
- **3 mục đích đặt sân:** `Tìm đối` (tự đẩy lên `/matches`), `Đã có đối` (tạo phòng trận đấu riêng, không rao tìm đối), và `Đá nội bộ` (chỉ khóa sân).
- **Cổng Chủ Sân (`/owner`):** Đăng nhập tách riêng vai trò Chủ sân, xem KPI ngày, quản lý lịch 9 ca, đặt hộ khách gọi điện, hủy lịch, **set giá mặc định 9 khung giờ** và **tải ảnh cụm sân lên**.

### 6. Cài đặt & Thông báo tương tác (`/settings`, `/notifications`)
- **Cài đặt:** Chuyển **Dark Mode / Light Mode**, đổi Avatar cá nhân, đổi mật khẩu.
- **Thông báo:** Chuông thông báo + Banner nổi kiểu điện thoại khi có trận đấu mới, cho phép bấm **`Đi` / `Không đi`** trực tiếp 1 chạm và xem lịch sử biến động Elo / OVR / cảnh báo nợ.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling & Icons:** Tailwind CSS v4 + Lucide React
- **Xuất ảnh Story 9:16:** `html-to-image`
- **Validation & Testing:** Zod + Vitest
- **Database Schema:** PostgreSQL 15+ (15 bảng, index ưu tiên, hàm Haversine GPS & hàm khóa chéo sân 7↔11 trong `db/schema.sql`)
- **Thanh toán chia tiền:** VietQR Quick Link (`img.vietqr.io`)

---

## Cấu trúc thư mục

```text
bongdaphui/
├── db/                             # Database Schema & Seed Data
│   ├── schema.sql                  # Schema PostgreSQL 15 bảng + Indexes + Functions GPS & 7v7/11v11
│   └── seed.sql                    # Dữ liệu mẫu: 1 mùa giải, 2 cụm sân, 2 CLB, 14 cầu thủ + 2 chủ sân
└── src/
    ├── app/                        # Routing các màn hình Next.js App Router
    │   ├── page.tsx                # Thẻ cầu thủ FIFA Online + Tùy biến & Xuất Story 9:16
    │   ├── login/page.tsx          # Đăng nhập tách 2 vai trò: Cầu thủ & Chủ sân
    │   ├── clubs/page.tsx          # Quản lý đa CLB (1 Captain + OTP) & Gọi người ngoài
    │   ├── matches/page.tsx        # Bảng kèo ghép đối (9 loại kèo + Rank dropdown có logo)
    │   ├── matches/[id]/page.tsx   # Điểm danh 1 chạm, Anti-Cheat, VietQR sau trận & Vote MVP
    │   ├── venues/page.tsx         # Quét sân GPS 2–10km & Đặt sân (Tìm đối / Đã có đối / Nội bộ)
    │   ├── owner/page.tsx          # Cổng quản lý riêng cho Chủ sân (9 ca, giá mặc định, ảnh sân)
    │   ├── notifications/page.tsx  # Trung tâm thông báo Elo, OVR & phản hồi lịch đấu
    │   └── settings/page.tsx       # Dark/Light Mode, Đổi Avatar & Đổi Mật khẩu
    ├── features/                   # Gom chung Logic + UI + Unit Test theo từng tính năng
    │   ├── player-card/            # Thẻ FIFA: player-stats.ts, FifaPlayerCard.tsx, StoryExporterModal.tsx, test
    │   ├── rank-elo/               # Rank & Elo: elo.ts, RankBallIcon.tsx, RankSelectDropdown.tsx, test
    │   ├── match-anticheat/        # Trận đấu, Anti-Cheat & VietQR: anti-cheat.ts, vietqr.ts, tests
    │   └── venues-booking/         # Quét sân GPS & Khóa chéo 7↔11: venues.ts, test
    └── shared/                     # Dùng chung toàn app: types.ts, mock-data.ts, auth-context.tsx, AppShell.tsx
```

---

## Cài đặt & Chạy dự án

### 1. Cài đặt dependencies & chạy Dev Server
*(Lưu ý trên Windows PowerShell nếu bị chặn script `.ps1`, thay `npm` bằng `npm.cmd`)*

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:3000` (bật DevTools `F12` → chế độ Mobile để có trải nghiệm chuẩn điện thoại).

### 2. Kiểm tra TypeScript, Unit Tests & Production Build

```bash
npm run typecheck
npm run test
npm run build
```

### 3. Khởi tạo PostgreSQL Database (tùy chọn khi nối DB thật)

Chạy lần lượt 2 file SQL trên PostgreSQL 15+ (Local, Docker, Supabase hoặc Neon):

```bash
psql "$DATABASE_URL" -f db/schema.sql
psql "$DATABASE_URL" -f db/seed.sql
```

---

## Tài khoản Demo nhanh (`/login`)

Mật khẩu mặc định cho tất cả tài khoản demo: `phui7demo`

| Vai trò | SĐT | Tên / Ghi chú |
| :--- | :--- | :--- |
| **Cầu thủ (Đa CLB)** | `0912000104` | Tuấn "Nhạc Trưởng" — Captain FC Chiến Binh Cầu Giấy & Member FC Anh Em Thanh Xuân |
| **Cầu thủ (Đội trưởng)** | `0913000204` | Tùng "Xavi" — Captain FC Anh Em Thanh Xuân |
| **Chủ sân bóng** | `0901000001` | Anh Thành Sân — Chủ Cụm sân Thành Phát (Cầu Giấy) |
| **Chủ sân bóng** | `0901000002` | Bảo Sân PKKQ — Chủ Cụm sân Phòng Không - Không Quân (Thanh Xuân) |
