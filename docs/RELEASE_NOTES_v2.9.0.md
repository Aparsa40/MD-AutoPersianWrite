# Release Notes — v2.9.0

**Release status:** Candidate — PR #77 merged; follow-up path-normalization changes and final release validation pending
**Candidate date:** 2026-12-02
**Latest stable baseline:** v2.8.0
**PR #77 merge commit:** `28694540ac9b57ed31a5be2f1e6359b97e0d5a95`

## Overview

نسخه کاندید 2.9.0 کار مستقیم با فایل‌های Markdown خارج از Workspace را در نسخه Electron ویندوز اضافه می‌کند. کاربر می‌تواند فایل را از Windows Explorer یا پنجره بومی برنامه باز کند، آن را در Session مستقل ویرایش کند و تغییرات را روی فایل اصلی یا یک نسخه کپی‌شده ذخیره کند.

## Added

### Windows Native Markdown Files

- پشتیبانی از باز کردن فایل‌های `.md` و `.markdown` از Windows Explorer و پنجره Native Open.
- ثبت per-user File Association برای نمایش MD-AutoPersianWrite در فهرست Open with بدون تغییر اجباری برنامه پیش‌فرض.
- مدیریت Single Instance و ارسال فایل انتخاب‌شده به نمونه فعال برنامه.
- پشتیبانی از انتخاب چند فایل، Sessionهای مستقل و فعال‌سازی Session موجود هنگام باز کردن دوباره همان مسیر.
- اعتبارسنجی پسوند و محدودیت اندازه ۵۰ مگابایت برای باز کردن فایل بومی.
- ذخیره اتمیک با فایل موقت و Rename.

## Save and Save As

- **Save:** ذخیره مستقیم روی همان فایل اصلی و در همان مسیر.
- **Save As:** ذخیره یک کپی در مسیر جدید؛ فایل اصلی در مسیر قبلی بدون تغییر باقی می‌ماند.
- پس از موفقیت Save As، Session فعال به فایل کپی‌شده متصل می‌شود و Saveهای بعدی روی همان نسخه جدید انجام می‌شوند.
- اگر مقصد Save As در Session دیگری باز باشد، برنامه برای جلوگیری از تداخل و بازنویسی ناخواسته عملیات را متوقف می‌کند.
- لغو Save As، تب و محتوای ذخیره‌نشده را حفظ می‌کند.

## Improved

- استفاده از Native Open Dialog در منوی File در نسخه Electron؛ File Input برای محیط مرورگر حفظ شده است.
- نگهداری مسیر و شناسه سند بومی در Document Session.
- هماهنگی Save و Save As در `src/components/workspace/WorkspaceToolbar.tsx` برای سند فعال هنگام استفاده از Workspace.
- حفظ نگاشت فایل اصلی پس از Save As برای جلوگیری از اینکه Session دیگری به‌اشتباه نسخه کپی‌شده را بازنویسی کند.
- نرمال‌سازی مسیرهای Windows با `path.win32` مستقل از سیستم‌عامل میزبان برای سازگاری تست‌های cross-platform.
- افزودن تست برای هویت مستقل نسخه Save As، حفظ هویت در همان مسیر و جلوگیری از مقصدی که در Session دیگری باز است.

## Security and Compatibility

- حفظ `contextIsolation: true` و `nodeIntegration: false`.
- عملیات فایل بومی از طریق IPCهای محدودشده preload انجام می‌شود.
- Save مستقیم فقط از نگاشت شناسه سند در Main Process به مسیر معتبر انجام می‌شود.
- ثبت Association در HKCU انجام می‌شود و Installer برنامه پیش‌فرض فایل‌های کاربر را تغییر نمی‌دهد.
- هنگام Uninstall فقط رجیستری‌های متعلق به برنامه حذف می‌شوند.

## Documentation

- `README.md`: معرفی قابلیت‌های Windows Native Files و نسخه کاندید.
- `CHANGELOG.md`: ثبت تغییرات نسخه 2.9.0.
- `docs/WINDOWS_FILE_ASSOCIATION.md`: معماری Open with، باز کردن، Save و Save As و تست دستی.
- `docs/ZZ-Deploy-and-Run.md`: دستورات تست، بسته‌بندی و چک‌لیست Release.
- `docs/01-Architecture.md`: به‌روزرسانی اشاره به نسخه جاری بدون تغییر ماهیت تاریخی سند Milestone.
- `docs/WORKSPACE_ARCHITECTURE.md`: تفکیک معماری فایل‌های بومی Windows از Workspace Provider.

## Validation

### Local validation — PR #77 baseline

The results below belong to the PR #77 merge commit. The follow-up path-normalization changes are being validated separately before release.

- `git diff --check`: passed.
- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm test -- --maxWorkers=1`: 6 test files, 39 tests passed.
- `npm run build`: passed; existing warnings remain for the large main chunk and the Mermaid static/dynamic import overlap.
- `npm run electron:build`: passed; Windows NSIS x64 installer generated successfully.
- یک Installer کاندید در اجرای قبلی از شاخه Feature ساخته شده بود؛ این فایل خروجی نهایی Release محسوب نمی‌شود و نباید منتشر شود.
- Installer نهایی باید پس از Merge تغییرات تکمیلی، مستقیماً از Tag `v2.9.0` ساخته و SHA-512 آن با `latest.yml` همان Build تطبیق داده شود.
- Installer به دلیل نبود گواهی Code Signing امضای دیجیتال نخواهد داشت.

### Follow-up validation — working tree after PR #77

- `git diff --check`: passed.
- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm test -- --maxWorkers=1`: 6 test files, 40 tests passed.
- `npm run build`: passed; the existing chunk-size and Mermaid import warnings remain.
- `npm run electron:build`: currently running; its final result and generated artifact must be verified before release.

### وضعیت و موارد باقی‌مانده پیش از انتشار پایدار

- PR #77 با موفقیت Merge شده است؛ CI مربوط به Node.js 20 و 22، تست‌ها، Build و CodeQL موفق بوده‌اند.
- دو اصلاح تکمیلی در `electron/fileUtils.mjs` و `electron/fileUtils.test.mjs` باید در PR تکمیلی بررسی و پس از موفقیت CI Merge شوند.
- تست‌های محلی و Build نهایی باید پس از این اصلاحات و روی Commit نهایی اجرا شوند.
- تست دستی Windows برای Open with، باز کردن چند فایل، Save، Save As و لغو عملیات هنوز انجام نشده است.
- پس از تأیید نهایی، Tag `v2.9.0` از `main` ساخته و Release پایدار همراه Installer نهایی منتشر می‌شود.

تا تکمیل موارد بالا، v2.9.0 همچنان Candidate است و نباید نسخه پایدار تلقی شود.
