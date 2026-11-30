# راهنمای اجرای محلی، تست و بسته‌بندی

## پیش‌نیازها

- Node.js سازگار با نسخه‌های تعریف‌شده در وابستگی‌های پروژه
- npm
- برای ساخت نسخه Windows: وابستگی‌های Electron و electron-builder که در `package.json` تعریف شده‌اند

## نصب وابستگی‌ها

در ریشه پروژه اجرا کنید:

```bash
npm ci
```

برای نصب معمولی در توسعه نیز می‌توان از `npm install` استفاده کرد. برای Buildهای قابل تکرار و CI، `npm ci` ترجیح دارد.

## اجرای محیط توسعه

```bash
npm run dev
```

Vite آدرس محلی را در ترمینال نمایش می‌دهد.

## بررسی کیفیت کد

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

هر چهار دستور باید پیش از Pull Request اجرا شوند. نتیجه واقعی هر اجرا باید بر اساس همان commit ثبت شود؛ نتایج قدیمی جایگزین اجرای مجدد نیستند.

## اجرای نسخه Electron در توسعه

ابتدا Vite را در یک ترمینال اجرا کنید:

```bash
npm run dev
```

سپس در ترمینال دوم:

```bash
npm run electron
```

## ساخت Installer ویندوز

```bash
npm run electron:build
```

این دستور ابتدا Build مخصوص Electron را اجرا می‌کند و سپس با electron-builder بسته Windows NSIS x64 را می‌سازد. محل و نام فایل خروجی را از لاگ نهایی electron-builder و پوشه خروجی همان اجرا بررسی کنید؛ وجود فایل نصبی باید به‌صورت واقعی تأیید شود.

## PWA و انتشار وب

Build وب:

```bash
npm run build
```

خروجی Vite در پوشه `dist` قرار می‌گیرد. استقرار وب باید از طریق تنظیمات میزبان پروژه (مانند Vercel) انجام شود. برای انتشار PWA، نسخه Cache در `public/sw.js` باید با نسخه برنامه هماهنگ باشد.

## نکات Release

- نسخه `package.json` و `package-lock.json` باید یکسان باشند.
- شناسه Cache در `public/sw.js` باید با نسخه Release هماهنگ باشد.
- Release پایدار GitHub باید Tag نسخه‌دار مانند `v2.8.0` داشته باشد.
- فایل Installer باید به‌عنوان Release Asset ضمیمه شود؛ صرفاً درج لینک دانلود کافی نیست.
- پس از انتشار، لینک و نام واقعی Asset را با GitHub Release بررسی کنید.
- قابلیت اعلان فعلی فقط هنگام باز بودن برنامه عمل می‌کند؛ اعلان پس از خروج کامل برنامه در این نسخه وجود ندارد.

## پیش از Merge و Release

```bash
git diff --check
git status --short --branch
npm run lint
npm run typecheck
npm test
npm run build
```

برای بسته‌بندی Electron نیز `npm run electron:build` را جداگانه اجرا و خروجی واقعی را بررسی کنید.
