# Release Notes — v2.8.0

**Release status:** Stable
**Release date:** 2026-12-01

## Overview

نسخه 2.8.0 قابلیت بررسی و اعلان به‌روزرسانی هنگام اجرای برنامه را اضافه می‌کند و شامل بهبودهای تجربه کار با Editor و Split View است.

## Added

### In-app Update Notifications

- بررسی آخرین GitHub Release پایدار پس از اجرای برنامه با تأخیر کوتاه.
- بررسی مجدد هنگام بازگشت پنجره به حالت visible/focus و به‌صورت دوره‌ای هر ۶ ساعت.
- نمایش اعلان بومی Electron؛ کلیک روی اعلان پنجره برنامه را restore و focus می‌کند.
- پشتیبانی از اعلان Service Worker در PWA، فقط در صورت اعطای مجوز Notification توسط کاربر.
- نمایش نوار اعلان درون برنامه با امکان باز کردن لینک فایل نصبی Release؛ اگر فایل نصبی موجود نباشد، صفحه Release باز می‌شود.
- امکان تعویق یادآوری همان نسخه به مدت ۲۴ ساعت.
- مدیریت خطاهای شبکه و timeout بدون مختل کردن ویرایش اسناد.
- جلوگیری از بررسی‌های هم‌زمان و حفظ نوار اعلان در خطاهای موقت شبکه.
- انتظار محدود برای تغییر Service Worker controller پیش از reload در PWA.

### Layout and Editing Experience

- محاسبه‌ی نسبت پنل‌ها بر اساس محدوده واقعی container، نه ابعاد کل پنجره.
- محدود کردن نسبت Split View برای جلوگیری از محو شدن کامل یکی از پنل‌ها.
- بهبود مدیریت reset شدن Session خالی و کاهش کار غیرضروری روی متن Markdown.

## Existing Performance Improvements

بهینه‌سازی‌های ادغام‌شده در PR #74 و موجود در خط پایه 2.7.2 نیز حفظ شده‌اند؛ از جمله اصلاح Scroll Sync، بهینه‌سازی Preview، مدیریت منابع رسانه با LRU، کاهش هزینه شمارش خطوط و سرویس مشترک persist. جزئیات در `docs/RELEASE_NOTES_v2.7.2.md` آمده است.

## Scope and Limitations

- اعلان فقط هنگام باز بودن و اجرای برنامه فعال است.
- اعلان هنگام بسته بودن کامل Electron یا PWA در این نسخه پشتیبانی نمی‌شود.
- در PWA، اعلان سیستمی به مجوز Notification نیاز دارد.
- اعلان بومی Electron عنوان و متن دارد؛ دو دکمه عملیاتی در نوار داخل برنامه قرار دارند، نه در Windows Toast.
- در Electron، دکمه دانلود لینک installer را باز می‌کند؛ نصب خودکار انجام نمی‌شود.

## Validation

- `npm run lint`: موفق.
- `npm run typecheck`: موفق.
- `npm test`: پنج فایل تست و ۲۹ تست موفق.
- `npm run build`: موفق؛ با هشدارهای شناخته‌شده اندازه Chunk اصلی و import دوگانه Mermaid.
- `npm run electron:build`: موفق؛ تولید Installer ویندوز NSIS x64.
- Installer به دلیل نبود گواهی Code Signing امضای دیجیتال ندارد.
