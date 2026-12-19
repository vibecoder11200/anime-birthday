# Deploy lên Vercel bằng Vercel CLI (Windows)

Project này là **static SPA** (Vite + React, build ra `dist/`). Không có server, không có API route,
không có biến môi trường. Vercel chỉ cần chạy `npm ci` → `npm run build` → phát thư mục `dist` qua CDN.

Kết quả: một URL dạng `https://anime-birthday.vercel.app` (có thể bị thêm hậu tố nếu tên đã có người dùng).

---

## 0. TL;DR

```powershell
npm i -g vercel
vercel whoami

git clone https://github.com/vibecoder11200/anime-birthday.git C:\dev\anime-birthday
cd C:\dev\anime-birthday
npm ci
npm run build

vercel --prod
```

Sáu lệnh trên là đủ khi CLI đã đăng nhập. Lưu ý: lần đầu `vercel --prod` vẫn hỏi setup project
(scope, tên, thư mục) như mục 4; các lần sau không hỏi nữa vì `.vercel/project.json` đã lưu liên kết.
Các mục dưới giải thích từng bước, từng prompt, và cách xử lý khi hỏng.

---

## 1. Điều kiện máy

| Thành phần | Yêu cầu | Kiểm tra |
|---|---|---|
| Windows | 10/11, PowerShell 7 hoặc Windows PowerShell 5.1 | `$PSVersionTable.PSVersion` |
| Node.js | 22 trở lên; khuyến nghị 24.x (khớp `engines` của repo) | `node -v` |
| npm | 10+ | `npm -v` |
| Git | bản mới, để clone repo | `git --version` |
| Tài khoản Vercel | đã đăng nhập sẵn (theo bạn) | `vercel whoami` |

Vercel hiện mặc định Node 26.x cho project mới, còn hỗ trợ 26/24/22. Repo này ghim trong `package.json`:

```json
"engines": { "node": "24.x" }
```

`engines.node` được ưu tiên hơn project settings, nên Vercel build bằng Node 24 — đúng bản đã test ở local.
Nếu máy bạn đang ở Node 26, vẫn chạy được (`npm run build`), nhưng Vercel sẽ dùng 24 theo pin.

---

## 2. Chuẩn bị Vercel CLI

Hai cách, chọn một:

```powershell
# Cách A: cài toàn cục
npm i -g vercel
vercel --version

# Cách B: không cài, gọi qua npx (chậm hơn lần đầu vì tải package)
npx vercel@latest --version
```

Kiểm tra đăng nhập:

```powershell
vercel whoami
```

- In ra username → đã auth, đi tiếp.
- Báo `Error: Not authorized` hoặc hỏi login → chạy `vercel login`, chọn GitHub/Email, xác nhận trên
  browser. Quay lại terminal khi thấy `Success!`.

### Lỗi PowerShell hay gặp khi cài global

```
vercel.ps1 cannot be loaded because running scripts is disabled on this system
```

Nguyên nhân: ExecutionPolicy chặn script `.ps1` mà npm tạo ra. Ba cách sửa, chọn một:

```powershell
# 1. Cho phép script người dùng tự tạo (khuyến nghị, phạm vi CurrentUser)
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
# đóng terminal, mở lại

# 2. Gọi bản .cmd thay vì .ps1
vercel.cmd --version

# 3. Không dùng bản global
npx vercel@latest --version
```

---

## 3. Lấy code và build thử ở local

```powershell
mkdir C:\dev -Force | Out-Null
git clone https://github.com/vibecoder11200/anime-birthday.git C:\dev\anime-birthday
cd C:\dev\anime-birthday
npm ci
npm run build
```

Vì sao `npm ci` chứ không `npm install`: Vercel chạy `npm ci` (khai báo trong `vercel.json`), nên dùng
đúng lệnh đó ở local để lỗi lockfile lộ ra trước khi deploy. Repo đã có `package-lock.json`.

`npm run build` chạy `tsc --noEmit && vite build`. Nghĩa là **lỗi TypeScript sẽ chặn deploy**; nếu máy
bạn build được thì Vercel cũng build được (cùng Node 24 theo `engines`, cùng lockfile).

Kiểm tra nhanh bản build:

```powershell
npm run preview -- --port 4173
# mở http://localhost:4173
```

Ba thứ cần thấy trước khi deploy: trang chủ hiện "265 characters", đổi tháng được, và bấm một ngày mở
được dialog.

### Vị trí thư mục

Đừng clone vào `Desktop`, `Documents` hay thư mục OneDrive đang sync. OneDrive giữ file lock, làm upload
treo hoặc `EPERM`. Dùng `C:\dev\...`, tránh dấu cách và dấu tiếng Việt trong đường dẫn.

---

## 4. Deploy preview lần đầu

```powershell
cd C:\dev\anime-birthday
vercel
```

CLI sẽ hỏi lần lượt:

| Prompt | Trả lời | Ghi chú |
|---|---|---|
| `Set up and deploy "C:\dev\anime-birthday"?` | `Y` | |
| `Which scope do you want to deploy to?` | chọn account của bạn | Nếu có nhiều team, chọn đúng team |
| `Link to existing project?` | `N` | Lần đầu. Lần sau CLI tự nhớ |
| `What's your project's name?` | `anime-birthday` | Quyết định subdomain `.vercel.app` |
| `In which directory is your code located?` | `./` | Repo chỉ chứa một app |
| `Auto-detected Project Settings (Vite) … modify?` | `N` | `vercel.json` đã khai báo build/output |

Kết quả cuối:

```
Preview: https://anime-birthday-<hash>.vercel.app
Inspect: https://vercel.com/<scope>/anime-birthday/<id>
```

Ghi chú:

- Lần deploy đầu tạo thư mục `.vercel/` (đã nằm trong `.gitignore`), chứa `project.json` để lần sau
  không hỏi lại. Đừng commit thư mục này: nó chứa ID project/org của bạn.
- Chỉ source được upload (khoảng 500 KB); build chạy trên hạ tầng Vercel, không phải máy bạn.
- Nếu mở link preview mà thấy trang đăng nhập của Vercel: đó là **Deployment Protection**, không phải
  lỗi. Tắt ở Project → Settings → Deployment Protection, hoặc dùng URL production bên dưới.

---

## 5. Deploy production

```powershell
vercel --prod
```

Kết quả: `Production: https://anime-birthday.vercel.app`

Các biến thể:

```powershell
vercel --prod --yes                 # không hỏi gì, dùng cho script/CI
vercel deploy --prod --yes          # tương đương vercel --prod
vercel ls anime-birthday            # liệt kê deployment
vercel inspect <url>                # chi tiết một deployment
```

---

## 6. Checklist sau khi deploy

Mở URL production và kiểm tra đúng những điểm sau (đây là các chỗ dễ hỏng khi đổi môi trường):

1. **Hero** hiện `265 characters`, `37`, và `February` là tháng nhiều sinh nhật nhất. Lịch mở đúng
   tháng hiện tại, ô của hôm nay có viền vàng và nhãn `TODAY`.
2. **Assets**: DevTools → Network, lọc `assets/`. Phải thấy `index-*.js` và `index-*.css` trả **200**,
   không có 404 (404 nghĩa là `outputDirectory` hoặc `base` sai).
3. **Font**: tiêu đề "Otanjoubi", "Every birthday" bo tròn (Zen Maru Gothic). Nếu mạng chặn Google Fonts
   thì chữ chuyển sang sans-serif — vẫn đọc được, không phải lỗi deploy.
4. **Calendar**: bấm một ô ngày có avatar (ví dụ 24/12) → dialog mở đúng ngày, danh sách đủ nhân vật.
5. **Character sheet**: bấm một tên → thấy ảnh, cung hoàng đạo, danh sách anime, điểm MAL của bạn.
6. **Search**: gõ `naruto` → `103 matches`.
7. **Filter**: chọn `One-Punch Man` → hiện empty state "No published birthdays here" (đúng, vì bộ này
   không có ngày sinh chính thức).
8. **Export**: bấm `Export .ics`, mở file bằng Google Calendar/Outlook → thấy sự kiện lặp hằng năm.
9. **Mobile**: mở bằng điện thoại, kiểm tra không scroll ngang và dialog vừa màn hình.

Nếu cả 9 mục đạt, deployment coi như verified.

---

## 7. `vercel.json` trong repo làm gì

File này đã có sẵn, nên CLI và Git integration dùng cùng một cấu hình:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "installCommand": "npm ci",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }]
    },
    {
      "source": "/favicon.svg",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=604800" }]
    }
  ]
}
```

Ý nghĩa:

- `installCommand` / `buildCommand` / `outputDirectory`: cố định đúng pipeline của project, không phụ
  thuộc vào việc Vercel đoán đúng framework.
- `headers` cho `/assets/(.*)`: tên file có hash nội dung, nên cache một năm là an toàn. HTML (`/`) vẫn
  được Vercel trả với cache ngắn, nên deploy mới hiện ngay.
- **Không có `rewrites`** vì app chỉ có một trang, không dùng client-side router. Nếu sau này thêm
  `react-router`, phải thêm:

```json
"rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
```

---

## 8. `.vercelignore`

Đã có trong repo, loại khỏi upload:

- `scripts/data/cache/`, `scripts/data/cache-mal/` — ~19 MB HTML cào về, chỉ dùng để build lại dữ liệu.
- `scripts/data/raw-*.json` — bản raw 1.4 MB.
- `render-check*/`, `shot-*.png` — ảnh QA.

`dist/` **không** bị loại, để còn dùng được luồng `vercel build` + `vercel deploy --prebuilt` (mục 10).

---

## 9. Cập nhật về sau

### Cách A — CLI (đơn giản nhất)

```powershell
cd C:\dev\anime-birthday
git pull
vercel --prod
```

### Cách B — Git integration (khuyến nghị cho về lâu dài)

Push vào `main` là Vercel tự deploy production, pull request tạo preview riêng.

1. Dashboard Vercel → **Add New… → Project** → import `vibecoder11200/anime-birthday`.
2. Framework Preset: Vite (Vercel tự đọc `vercel.json`, không cần điền tay).
3. **Deploy**.

Nếu project đã tạo bằng CLI và muốn nối Git: Project → **Settings → Git → Connect Git Repository**.
Sau khi nối, đừng deploy song song bằng CLI nữa để tránh hai nguồn production lệch nhau.

Build settings cần khớp khi tạo bằng dashboard:

| Setting | Giá trị |
|---|---|
| Framework Preset | Vite |
| Root Directory | `.` |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Node.js Version | 24.x (đã ghim trong `engines`) |
| Environment Variables | không có |

---

## 10. Xem lịch sử, rollback, promote

```powershell
vercel ls anime-birthday          # các deployment gần đây
vercel inspect <url>              # log build + metadata
vercel rollback                   # đưa production về deployment trước đó
vercel promote <preview-url>      # đưa một preview lên production
```

Tương đương trên dashboard: **Deployments** → chọn deployment → `⋯` → **Promote to Production** hoặc
**Rollback**. Nếu lệnh CLI không có trong version bạn dùng, dashboard luôn có.

### Luồng CI/prebuilt (tuỳ chọn)

Build ở máy bạn rồi chỉ upload kết quả — hữu ích khi mạng yếu hoặc muốn deploy đúng artifact đã test:

```powershell
vercel pull --yes --environment=production
vercel build --prod
vercel deploy --prebuilt --prod
```

Lưu ý: `--prebuilt` dùng `dist/` local, nên đừng thêm `dist/` vào `.vercelignore`.

---

## 11. Gắn domain riêng

```powershell
vercel domains add your-domain.com
```

Hoặc Project → **Settings → Domains** → Add. Vercel hiện bản ghi DNS cần tạo (thường là `A` cho apex và
`CNAME` cho `www`) — dùng đúng giá trị trong màn hình đó, đừng copy IP từ bài viết cũ vì Vercel đổi theo
thời điểm.

Nếu domain đang ở Cloudflare: tạo bản ghi theo hướng dẫn của Vercel, **tắt proxy (đám mây xám)** trong
lúc verify, sau đó bật lại nếu muốn. SSL do Vercel cấp tự động.

---

## 12. Sự cố thường gặp

| Hiện tượng | Nguyên nhân | Cách sửa |
|---|---|---|
| `Error: Project not found` | `.vercel/project.json` trỏ project đã xoá hoặc khác scope | `vercel link` lại, chọn đúng scope; hoặc xoá `.vercel/` rồi `vercel` lại |
| Trang trắng, Network 404 `/assets/index-*.js` | `outputDirectory` sai, hoặc `base` bị đổi | Kiểm tra `dist/assets` có file; `vercel.json` output `dist`; `base` để mặc định `/` |
| Build fail `error TS6133` / `TS2304` | `npm run build` có `tsc --noEmit` | Chạy `npx tsc --noEmit` ở local, sửa, commit |
| `npm ci can only install with an existing package-lock.json` | Thiếu lockfile khi clone/export | Giữ `package-lock.json` trong repo, commit lại |
| `vercel.ps1 cannot be loaded…` | ExecutionPolicy | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, hoặc `vercel.cmd`, hoặc `npx vercel@latest` |
| Upload chậm, treo ở bước "Uploading" | Thư mục trong OneDrive/Desktop sync, hoặc cache chưa ignore | Chuyển sang `C:\dev`, kiểm tra `.vercelignore` |
| Preview mở ra trang login Vercel | Deployment Protection | Settings → Deployment Protection → tắt Vercel Authentication, hoặc dùng URL production |
| Project bị đặt tên `anime-birthday-1234` | Subdomain `.vercel.app` đã có người dùng | Giữ tên khác, hoặc gắn domain riêng |
| Đổi tháng xong URL không đổi | App không sync state lên URL (theo thiết kế) | Đây là hành vi hiện tại, không phải lỗi deploy |
| Ảnh nhân vật trắng | CDN AniList/MAL bị chặn ở mạng người xem | App tự fallback chữ cái đầu; không liên quan build |

---

## 13. Ghi chú riêng của project

- Bundle: ~430 KB JS / ~42 KB CSS (gzip ~108 KB / ~8.6 KB). Chưa cần code-splitting.
- Toàn bộ 265 ngày sinh nằm trong bundle (`src/data/birthdays.json`, 152 KB). Không có request API lúc
  chạy, nên hosting tĩnh là đủ và không cần serverless function.
- Ảnh nhân vật tải từ CDN AniList/MyAnimeList, font từ Google Fonts. Cả hai là third-party: app vẫn dùng
  được khi một trong hai không tải (avatar fallback chữ cái, font fallback system).
- Không có secret, không có `.env`. Nếu sau này thêm, khai báo bằng `vercel env add` và **không** commit.

---

## 14. Cheat sheet

```powershell
# kiểm tra
vercel whoami
node -v

# lần đầu
npm ci
npm run build
vercel                       # preview
vercel --prod                # production

# lần sau
git pull
vercel --prod --yes

# vận hành
vercel ls anime-birthday
vercel inspect <url>
vercel rollback
vercel promote <preview-url>
```
