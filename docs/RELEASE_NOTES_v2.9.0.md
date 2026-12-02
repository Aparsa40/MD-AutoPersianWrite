# Release Notes — v2.9.0

**Release status:** Candidate — local validation passed; GitHub CI and manual Windows smoke tests pending
**Candidate date:** 2026-12-02
**Latest stable baseline:** v2.8.0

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

### Local validation

- `git diff --check`: passed.
- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm test -- --maxWorkers=1`: 6 test files, 39 tests passed.
- `npm run build`: passed; existing warnings remain for the large main chunk and the Mermaid static/dynamic import overlap.
- `npm run electron:build`: passed; Windows NSIS x64 installer generated successfully.
- Installer: `MD-AutoPersianWrite-Setup-2.9.0.exe` — 252,100,626 bytes.
- Installer SHA-256: `D976F6A932DA00557F64E3F10BD91271789CE69D72FFDD0667953BF72865145E`.
- Installer SHA-512 was verified against `dist/latest.yml`; its URL now matches the final hyphenated filename.
- Installer is not digitally signed because no code-signing certificate is configured.

### Pending before stable release

- Push branch and create Pull Request.
- GitHub Actions CI must pass on the pushed commit.
- Manual Windows smoke tests for Open with, multiple file opening, Save, Save As, and cancel behavior.
- Merge and create the stable GitHub Release from the verified merge commit.

Until those items are complete, v2.9.0 remains a Candidate and must not be treated as a stable release.
