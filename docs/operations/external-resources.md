# External Resource Operations

این فایل فقط عملیات انجام‌شده یا از پیش تأییدشده‌ای را ثبت می‌کند که خارج از Project Root اثر فایل‌سیستمی دارند.

## 2026-12-10 — npm shared cache

- **Path:** `C:\Users\HH\AppData\Local\npm-cache`
- **Operation:** خواندن/نوشتن Cache مشترک npm هنگام نصب و بررسی وابستگی‌ها.
- **Purpose:** بازحل وابستگی‌های `minimatch` و بازتولید `package-lock.json` برای رفع هشدار امنیتی.
- **Responsible tool/process:** Desktop Commander روی دستگاه Windows، با npm CLI.
- **Commands executed:**
  - `npm install --package-lock-only --ignore-scripts --no-audit --no-fund`
  - `npm install --ignore-scripts --no-audit --no-fund`
  - `npm audit --json` (فرایند به‌دلیل عدم دریافت خروجی متوقف شد؛ فایل گزارش خروجی در Project Root قرار داشت.)
- **Observed result:** نصب وابستگی‌ها با موفقیت پایان یافت؛ npm اعلام کرد ۱۲ بسته اضافه و ۱ بسته تغییر کرده است. Cache مشترک ممکن است شامل metadata، tarballها و logهای npm باشد؛ محتوای دقیق فایل‌های تغییرکرده تفکیک نشده است.
- **Status / retention:** Cache مشترک و خارج از Project Root است؛ نگهداری می‌شود. هیچ فایل یا پوشه‌ای در این مسیر حذف یا پاک‌سازی نشده است.
- **Cleanup:** انجام نشود مگر با درخواست و تأیید جداگانه کاربر. برای اجرای بعدی، در صورت نیاز Cache باید به مسیر محلی داخل `test-artifacts/` هدایت شود.


## 2026-12-22 — Unexpected npm diagnostic log outside Project Root

- **Exact path:** `C:\Users\HH\AppData\Local\npm-cache\_logs\2026-12-21T22_45_18_366Z-debug-0.log`
- **Operation:** File creation by npm as a diagnostic log.
- **Purpose:** Diagnostic output from an unintended `npm ls --depth=0` invocation that ran in Desktop Commander's default working directory because the command omitted `Set-Location` to the authorized project root.
- **Responsible tool/process:** Desktop Commander `start_process` on Windows; `npm.cmd`.
- **Command:** `npm.cmd ls --depth=0` (executed from the Desktop Commander runtime directory, not the project directory).
- **Status:** Unexpected external temporary diagnostic file. Its contents and ownership have not been inspected; no attempt was made to open, modify, move, or delete it.
- **Cleanup / retention:** Leave untouched. Any cleanup requires a separate explicit user instruction and approval. Future commands must set and verify the exact Project Root before invoking npm or other project tools.