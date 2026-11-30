# Release Notes — v2.7.2

**Release date:** 2026-11-29  
**Release type:** Patch (security, dependency maintenance, and stability)

## Overview

نسخه 2.7.2 یک انتشار Patch با تمرکز بر رفع آسیب‌پذیری‌های وابستگی‌ها و تثبیت تجربه کار با اسناد است. قابلیت‌های پایه‌ای این نسخه علاوه بر اصلاحات امنیتی، شامل بهبودهای عملکردی و مدیریت منابع ادغام‌شده در PR #74 نیز هستند.

## Performance and Stability

این موارد در PR #74 پیش از انتشار 2.7.2 وارد شاخه اصلی شده‌اند:

- بهینه‌سازی Preview با محاسبه‌ی خالص و memoized شناسه Headingها؛ جلوگیری از تغییر state/ref در حین render و بهبود پایداری React StrictMode.
- یکپارچه‌سازی renderer تیترهای Markdown و حذف بلوک‌های تکراری h1 تا h6.
- اصلاح همگام‌سازی دوطرفه Scroll بین Editor و Preview و پاک‌سازی listenerها.
- کاهش هزینه‌ی محاسبه‌ی تعداد خطوط با پیمایش مستقیم newlineها به‌جای ساخت آرایه‌ی کامل با split.
- افزودن cancellation guard برای بارگذاری تصاویر و جلوگیری از setState پس از unmount یا تغییر سریع منبع.
- محدودسازی کش Blob URL رسانه‌ها با LRU و آزادسازی URLهای قدیمی هنگام تغییر Workspace.
- یکپارچه‌سازی منطق ذخیره‌سازی Sessionها در سرویس مشترک documentPersist.
- بهبود رفتار Paste با خواندن مقدار معتبر textarea در لحظه‌ی رویداد.

این بهینه‌سازی‌ها برای کاهش پردازش غیرضروری، مصرف منابع و احتمال کندی در اسناد بزرگ طراحی شده‌اند؛ عملکرد نهایی همچنان به حجم و پیچیدگی سند و سخت‌افزار وابسته است.

## Security and Dependency Updates

- رفع هشدارهای امنیتی گزارش‌شده‌ی Dependabot با به‌روزرسانی dependency tree در `package-lock.json`.
- اعمال overrides در `package.json` برای وابستگی‌های غیرمستقیم:
  - `katex >=0.18.2`
  - `minimatch >=11.0.1`
- نسخه برنامه در `package.json` و `package-lock.json` برابر `2.7.2` است.

## Existing Product Capabilities

- Markdown Editor با پشتیبانی RTL/LTR و Live Preview.
- پشتیبانی از GFM، جدول، Task List، Syntax Highlighting، KaTeX و Mermaid.
- درج و نمایش تصویر و ویدئوی MP4 در سند و Preview.
- Split View افقی/عمودی، Outline و همگام‌سازی Editor و Preview.
- Local Workspace و معماری Cloud Workspace مبتنی بر Provider، همراه با Google Drive adapter.
- PWA و Service Worker با cache versioning.

## Validation

طبق گزارش ثبت‌شده در PR #75:

- `npm audit`: صفر آسیب‌پذیری گزارش‌شده.
- `npm run lint`: موفق.
- `npm run typecheck`: موفق.
- `npm test`: چهار مجموعه تست و ۲۲ تست موفق.
- `npm run build`: موفق.

این نتایج مربوط به commitهای PR #75 هستند؛ برای هر تغییر جدید، نتایج اعتبارسنجی همان commit باید جداگانه بررسی شوند.

## Upgrade

```bash
npm ci
npm run build
```
