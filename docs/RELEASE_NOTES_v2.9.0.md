# Release Notes — v2.9.0

**Release status:** Stable — published on GitHub Releases on 2026-12-03  
**Release date:** 2026-12-03  
**Latest stable release:** v2.9.0  
**PR #77 merge commit:** 28694540ac9b57ed31a5be2f1e6359b97e0d5a95
**Windows path follow-up included in tag:** `1b0bd1a`

## Overview

نسخه 2.9.0 کار مستقیم با فایل‌های Markdown خارج از Workspace را در نسخه Electron ویندوز اضافه می‌کند. کاربر می‌تواند فایل را از Windows Explorer یا پنجره بومی برنامه باز کند، آن را در Session مستقل ویرایش کند و تغییرات را روی فایل اصلی یا یک نسخه کپی‌شده ذخیره کند.

## Added

### Windows Native Markdown Files

- پشتیبانی از باز کردن فایل‌های .md و .markdown از Windows Explorer و پنجره Native Open.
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
- هماهنگی Save و Save As در src/components/workspace/WorkspaceToolbar.tsx برای سند فعال هنگام استفاده از Workspace.
- حفظ نگاشت فایل اصلی پس از Save As برای جلوگیری از اینکه Session دیگری به‌اشتباه نسخه کپی‌شده را بازنویسی کند.
- نرمال‌سازی مسیرهای Windows با path.win32 مستقل از سیستم‌عامل میزبان برای سازگاری تست‌های cross-platform.
- افزودن تست برای هویت مستقل نسخه Save As، حفظ هویت در همان مسیر و جلوگیری از مقصدی که در Session دیگری باز است.

## Security and Compatibility

- حفظ contextIsolation: true و nodeIntegration: false.
- عملیات فایل بومی از طریق IPCهای محدودشده preload انجام می‌شود.
- Save مستقیم فقط از نگاشت شناسه سند در Main Process به مسیر معتبر انجام می‌شود.
- ثبت Association در HKCU انجام می‌شود و Installer برنامه پیش‌فرض فایل‌های کاربر را تغییر نمی‌دهد.
- هنگام Uninstall فقط رجیستری‌های متعلق به برنامه حذف می‌شوند.

## Documentation

- README.md: معرفی قابلیت‌های Windows Native Files و نسخه 2.9.0.
- CHANGELOG.md: ثبت تغییرات نسخه 2.9.0.
- docs/WINDOWS_FILE_ASSOCIATION.md: معماری Open with، باز کردن، Save و Save As و تست دستی.
- docs/ZZ-Deploy-and-Run.md: دستورات تست، بسته‌بندی و چک‌لیست Release.
- docs/01-Architecture.md: به‌روزرسانی اشاره به نسخه جاری بدون تغییر ماهیت تاریخی سند Milestone.
- docs/WORKSPACE_ARCHITECTURE.md: تفکیک معماری فایل‌های بومی Windows از Workspace Provider.
- `docs/SECURITY_DEPENDENCY_REVIEW_2026-12-10.md`: بررسی امنیت وابستگی‌ها پس از انتشار v2.9.0.

## Validation and publication record

The published GitHub Release description for v2.9.0 records the following release checks:

- Lint, type checking, 40 automated tests, and production build passed.
- Windows NSIS x64 installer was packaged for Electron 44.9.1: `MD-AutoPersianWrite-Setup-2.9.0.exe` (132,889,884 bytes).
- Installer SHA-512 was checked against the published latest.yml metadata.
- The published installer was **not code-signed** because no signing certificate was configured.
- Manual end-to-end Windows Explorer/Open with/Save/Save As testing was not recorded in the release description.

This document previously contained pre-release candidate notes. The published GitHub Release is the authoritative record of the release status and assets.

## Code signing policy

The v2.9.0 installer remains unsigned. Future signed releases must follow the repository [Code signing policy](CODE_SIGNING_POLICY.md). The SignPath Foundation application and approval are separate from this already-published release.

## Post-release dependency security work

Dependency remediation started after the v2.9.0 publication is not included in this release. The remaining `glob 7` advisory is intentionally not marked as resolved; any follow-up release must wait for compatible remediation and validation.
