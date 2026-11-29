# Release Notes v2.7.2

**Release date:** 2026-11-29  
**Release type:** Patch (security and dependency maintenance)

## Overview

نسخه 2.7.2 یک انتشار Patch با تمرکز بر رفع آسیب‌پذیری‌های وابستگی‌ها و آماده‌سازی نسخه پایدار است. این نسخه قابلیت کاربری جدید یا تغییر عمدی در رفتار محصول معرفی نمی‌کند و اصلاحات نسخه 2.7.1 را حفظ می‌کند.

## Security and Dependency Updates

- رفع ۲۶ هشدار امنیتی Dependabot با به‌روزرسانی dependency tree در `package-lock.json`.
- اعمال `overrides` در `package.json` برای وابستگی غیرمستقیم:
  - `katex` به محدوده `>=0.18.2` جهت رفع هشدارهای وابسته به Mermaid و rehype-katex.
  - `minimatch` به محدوده `>=11.0.1` جهت رفع آسیب‌پذیری ReDoS در ابزارهای build/lint.
- نسخه برنامه در `package.json` و `package-lock.json` برابر `2.7.2` است.

## Compatibility

- این انتشار از نوع Patch و در شاخه سازگاری `2.x` است.
- تغییرات dependency با هدف حفظ سازگاری و بدون تغییر عمدی API یا قابلیت‌های محصول انجام شده‌اند.

## Validation

طبق گزارش ثبت‌شده در PR #75:

- `npm audit`: `0 vulnerabilities`
- `npm run lint`: موفق، بدون warning
- `npm run typecheck`: موفق
- `npm test`: چهار مجموعه تست، ۲۲ تست موفق
- `npm run build`: موفق

این نتایج از گزارش PR ثبت شده‌اند؛ بررسی وضعیت انتشار نهایی باید پس از Merge و اجرای workflowهای شاخه `main` انجام شود.

## Upgrade

برای دریافت اصلاحات امنیتی، وابستگی‌ها را از lockfile نصب و پروژه را build کنید:

```bash
npm ci
npm run build
```
