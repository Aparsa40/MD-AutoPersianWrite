# راهنمای اجرای محلی، تست و بسته‌بندی

## پیش‌نیازها

- Node.js سازگار با نسخه‌های تعریف‌شده در وابستگی‌های پروژه
- npm
- برای ساخت نسخه Windows: وابستگی‌های Electron و electron-builder که در package.json تعریف شده‌اند

## نصب وابستگی‌ها

در ریشه پروژه اجرا کنید:

~~~bash
npm ci
~~~

برای نصب معمولی در توسعه نیز می‌توان از npm install استفاده کرد. برای Buildهای قابل تکرار و CI، npm ci ترجیح دارد.

## اجرای محیط توسعه

~~~bash
npm run dev
~~~

Vite آدرس محلی را در ترمینال نمایش می‌دهد.

## بررسی کیفیت کد

~~~bash
npm run lint
npm run typecheck
npm test -- --maxWorkers=1
npm run build
git diff --check
~~~

هر پنج بررسی باید پیش از Pull Request اجرا شوند. در سیستم‌های کم‌منبع، اجرای Vitest با --maxWorkers=1 از ایجاد چند Worker هم‌زمان جلوگیری می‌کند. نتیجه واقعی هر اجرا باید بر اساس همان commit ثبت شود؛ نتایج قدیمی جایگزین اجرای مجدد نیستند.

## اجرای نسخه Electron در توسعه

ابتدا Vite را در یک ترمینال اجرا کنید:

~~~bash
npm run dev
~~~

سپس در ترمینال دوم:

~~~bash
npm run electron
~~~

## ساخت Installer ویندوز

~~~powershell
npm run build:electron
.\node_modules\.bin\electron-builder.cmd --win nsis --x64 --publish never --config.directories.output=release-artifacts
~~~

دستور اول Build مخصوص Electron را اجرا می‌کند و دستور دوم بسته Windows NSIS x64 را می‌سازد. محل و نام فایل خروجی را از لاگ نهایی electron-builder و پوشه خروجی همان اجرا بررسی کنید؛ وجود فایل نصبی باید به‌صورت واقعی تأیید شود.

برای Release، Installer باید از همان commitی ساخته شود که PR آن بررسی و Merge شده است. فایل واقعی تولیدشده را با نام و اندازه‌اش ثبت کنید و همان فایل را به Release متناظر با Tag ضمیمه کنید؛ از Installer قدیمی پوشه dist استفاده نکنید.

## Windows CI و SignPath Foundation

Workflow زیر برای Build ویندوز و آماده‌سازی امضا اضافه شده است:

**.github/workflows/windows-release-signpath.yml**

رفتار Workflow:

- Pull Request به main: تست‌ها و ساخت Installer روی Windows Runner؛ خروجی unsigned به‌صورت GitHub Actions Artifact نگهداری می‌شود.
- اجرای دستی از main: نسخه ورودی، نسخه package.json، نام Installer، ProductName/ProductVersion و Tag متناظر بررسی می‌شوند.
- اگر تنظیمات SignPath هنوز ثبت نشده باشند، خروجی unsigned ساخته می‌شود و مرحله امضا Skip خواهد شد.
- پس از ثبت Secretها و Variableهای SignPath، Workflow درخواست امضا را ارسال می‌کند و تا پایان تأیید دستی SignPath منتظر می‌ماند.
- پس از دریافت فایل امضاشده، Get-AuthenticodeSignature باید وضعیت Valid برگرداند.
- انتشار GitHub Release خودکار نیست؛ فایل signed باید پس از بررسی توسط Maintainer به Release متناظر ضمیمه شود.

جزئیات درخواست، متغیرهای موردنیاز و تنظیمات SignPath در docs/SIGNPATH_SETUP.md و سیاست تیم در docs/CODE_SIGNING_POLICY.md آمده است.

**مهم:** اولین نسخه امضاشده باید نسخه جدیدی باشد که از main بررسی‌شده و Tag متناظر ساخته شده است. Release فعلی v2.9.0 بدون امضا باقی می‌ماند.

پس از امضای Installer، هش فایل تغییر می‌کند. فایل‌های latest.yml و .blockmap ساخته‌شده پیش از امضا را نباید به‌عنوان metadata معتبر فایل signed منتشر کرد. Update checker فعلی از GitHub Releases API و فایل Installer استفاده می‌کند و این دو فایل را مصرف نمی‌کند؛ اگر در آینده updater به آن‌ها وابسته شد، باید metadata مربوط به خروجی امضاشده دوباره تولید و اعتبارسنجی شود.

## PWA و انتشار وب

Build وب:

~~~bash
npm run build
~~~

خروجی Vite در پوشه dist قرار می‌گیرد. استقرار وب باید از طریق تنظیمات میزبان پروژه (مانند Vercel) انجام شود. برای انتشار PWA، نسخه Cache در public/sw.js باید با نسخه برنامه هماهنگ باشد.

## نکات Release

- نسخه package.json و package-lock.json باید یکسان باشند.
- شناسه Cache در public/sw.js باید با نسخه Release هماهنگ باشد.
- Tag باید با الگوی vMAJOR.MINOR.PATCH ساخته شود.
- آخرین نسخه پایدار منتشرشده v2.9.0 است؛ Installer این نسخه unsigned است.
- Release پایدار GitHub باید از Tag نسخه‌دار مانند v2.9.1 ساخته شود.
- اصلاحات امنیتی وابستگی‌ها پس از انتشار `v2.9.0` در آن نسخه وجود ندارند؛ `v2.9.1` فقط نسخه Patch پیشنهادی است و تا تعیین تکلیف هشدار `glob` و موفقیت اعتبارسنجی نهایی نباید منتشر شود.
- فایل Installer باید به‌عنوان Release Asset ضمیمه شود؛ صرفاً درج لینک دانلود کافی نیست.
- در Windows، Installer از طریق build/installer.nsh گزینه Open with را برای .md و .markdown در سطح کاربر ثبت می‌کند؛ برنامه پیش‌فرض موجود را بدون انتخاب کاربر تغییر نمی‌دهد.
- جزئیات Open with، باز کردن، Save، Save As و حذف File Association در docs/WINDOWS_FILE_ASSOCIATION.md آمده است.
- Save As یک کپی مستقل ایجاد می‌کند و پس از موفقیت، Session فعال را به نسخه جدید متصل می‌کند؛ فایل اصلی تغییر نمی‌کند.
- پس از انتشار، لینک، نام و اندازه واقعی Asset را با GitHub Release بررسی کنید.
- قابلیت اعلان فعلی فقط هنگام باز بودن برنامه عمل می‌کند؛ اعلان پس از خروج کامل برنامه در این نسخه وجود ندارد.
- هر Release امضاشده باید لینک Code Signing Policy را در توضیحات همان GitHub Release داشته باشد.

## پیش از Merge و Release

~~~powershell
git diff --check
git status --short --branch
npm run lint
npm run typecheck
npm test -- --maxWorkers=1
npm run build
npm run build:electron
.\node_modules\.bin\electron-builder.cmd --win nsis --x64 --publish never --config.directories.output=release-artifacts
~~~

همه بررسی‌ها باید روی همان commit نهایی اجرا شوند. پس از Push، نتیجه CI در GitHub نیز باید موفق باشد. پیش از Merge و Release، تست دستی Open with و Save/Save As روی Windows انجام شود.
