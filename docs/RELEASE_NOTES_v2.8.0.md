# Release Notes — v2.8.0

**Release status:** Draft  
**Target:** Next stable release

## Overview

نسخه 2.8.0 شامل بهبودهای تجربه کار با Editor و قابلیت بررسی و اعلان به‌روزرسانی در زمان اجرای برنامه است.

## Added

### In-app Update Notifications

- بررسی آخرین GitHub Release پایدار پس از اجرای برنامه.
- بررسی مجدد هنگام بازگشت پنجره به حالت visible/focus و به‌صورت دوره‌ای هر ۶ ساعت.
- نمایش اعلان بومی در Electron.
- پشتیبانی از اعلان Service Worker در PWA، در صورت اعطای مجوز Notification توسط کاربر.
- نمایش نوار اعلان درون برنامه با امکان رفتن به صفحه/فایل دانلود نسخه جدید.
- امکان تعویق یادآوری همان نسخه به مدت ۲۴ ساعت.
- مدیریت خطاهای شبکه و timeout بدون مختل کردن ویرایش اسناد.

### Layout and Editing Experience

- محاسبه‌ی نسبت پنل‌ها بر اساس محدوده واقعی container، نه ابعاد کل پنجره.
- محدود کردن نسبت Split View برای جلوگیری از محو شدن کامل یکی از پنل‌ها.
- بهبود مدیریت reset شدن Session خالی و کاهش کار غیرضروری روی متن Markdown.

## Existing Performance Improvements

بهینه‌سازی‌های ادغام‌شده در PR #74 و موجود در خط پایه 2.7.2 نیز حفظ شده‌اند؛ از جمله اصلاح Scroll Sync، بهینه‌سازی Preview، مدیریت منابع رسانه و سرویس مشترک persist. جزئیات در `docs/RELEASE_NOTES_v2.7.2.md` آمده است.

## Scope and Limitations

- اعلان فقط هنگام باز بودن و اجرای برنامه فعال است.
- اعلان هنگام بسته بودن کامل Electron یا PWA در این نسخه پشتیبانی نمی‌شود.
- در PWA، اعلان سیستمی به مجوز Notification نیاز دارد.
- در Electron، دکمه دانلود لینک installer را باز می‌کند؛ نصب خودکار انجام نمی‌شود.

## Validation

نتایج نهایی lint، typecheck، tests، build و بسته‌بندی Electron پس از تکمیل Release در این بخش ثبت می‌شوند.
