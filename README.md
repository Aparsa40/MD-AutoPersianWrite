MD-AutoPersianWrite V2.9.0

ویرایشگر مدرن، ماژولار و راست‌چین (RTL) Markdown با پشتیبانی از متن ترکیبی فارسی/انگلیسی، KaTeX، Mermaid، Syntax Highlighting، Live Preview، PWA و Workspace محلی/ابری.

## معرفی

MD-AutoPersianWrite یک ویرایشگر Markdown برای ایجاد و مدیریت اسناد فارسی و انگلیسی است که با تمرکز بر تجربه کاربری RTL، رندر دقیق Markdown، مدیریت Workspace و معماری قابل توسعه ساخته شده است.

آخرین نسخه پایدار منتشرشده پروژه `2.9.0` است (انتشار در ۳ دسامبر ۲۰۲۶). [مشاهده و دریافت نسخه 2.9.0 در GitHub Releases](https://github.com/Aparsa40/MD-AutoPersianWrite/releases/tag/v2.9.0). اصلاحات امنیتی وابستگی‌ها در شاخه توسعه هنوز منتشر نشده‌اند؛ نسخه `2.9.1` نیز هنوز Release نشده است.

## 🚀 قابلیت‌های اصلی

### ✍️ Editor و Markdown
- ویرایشگر Markdown با پشتیبانی از RTL/LTR هوشمند.
- حفظ ساختار متن ترکیبی فارسی و انگلیسی.
- Live Preview با نمایش همزمان خروجی Markdown.
- هماهنگ‌سازی Editor و Preview هنگام پیمایش و حرکت Cursor.
- حالت‌های نمایش Editor، Preview و Split View.
- چیدمان افقی و عمودی پنل‌ها و Resize کردن بخش‌های مختلف رابط کاربری.
- Outline برای پیمایش سریع Headingها.
- Paste هوشمند از HTML و Rich Text.
- Insert فایل‌های Markdown و Text.
- اعمال رنگ روی بخش انتخاب‌شده متن.
- پشتیبانی از درج تصاویر و ویدئوهای MP4 در Markdown و نمایش آن‌ها در Preview.

### 🧮 Rendering Engine

**Markdown Rendering**
- پشتیبانی از GitHub Flavored Markdown (GFM)، Table و Task List.
- Syntax Highlighting برای Code Blockها.
- حفظ ساختار خام Mermaid برای رندر نمودارها.

**Mathematical Rendering**
- پشتیبانی از KaTeX.
- رندر فرمول‌های LaTeX در حالت Inline و Block.

**Diagram Rendering**

پشتیبانی از Mermaid.js برای Flowchart، Sequence Diagram، Class Diagram، Gantt Chart و سایر نمودارهای Mermaid.

**HTML Processing**
- پردازش HTML با کنترل tag و attributeهای مجاز.
- مدیریت URL protocolها برای افزایش امنیت.

### 📁 فایل‌های محلی در Windows — نسخه 2.9.0

- باز کردن فایل‌های .md و .markdown از منوی «فایل ← باز کردن فایل...» با پنجره بومی Windows.
- باز کردن فایل با دوبار کلیک از Windows Explorer یا انتخاب MD-AutoPersianWrite از فهرست Open with؛ Installer فقط برنامه را به‌عنوان گزینه سازگار ثبت می‌کند و برنامه پیش‌فرض فعلی فایل‌ها را بدون اجازه کاربر تغییر نمی‌دهد.
- پشتیبانی از چند سند در تب‌های مستقل و جلوگیری از باز شدن چند نمونه برنامه هنگام ارسال فایل جدید.
- Save تغییرات را روی فایل اصلی و در همان مسیر ذخیره می‌کند.
- Save As یک کپی در مسیر جدید می‌سازد و پس از موفقیت، Session فعال را به کپی متصل می‌کند؛ فایل اصلی بدون تغییر باقی می‌ماند.
- ثبت File Association به‌صورت per-user در HKCU برای پسوندهای .md و .markdown؛ حذف فقط ثبت‌های متعلق به برنامه هنگام Uninstall.
- محدودیت خواندن فایل بومی تا ۵۰ مگابایت و اعتبارسنجی پسوند فایل.

مستند فنی: **docs/WINDOWS_FILE_ASSOCIATION.md**

### 📁 Workspace

MD-AutoPersianWrite از معماری Workspace مبتنی بر Provider استفاده می‌کند که رابط کاربری را از روش ذخیره‌سازی جدا می‌کند.

قابلیت‌ها:
- Workspace Manager و Workspace Explorer
- Local Workspace بر پایه File System Access API
- Cloud Workspace Architecture و Google Drive Provider
- Create File / Folder، Rename، Delete، Copy، Move و Refresh
- Drag & Drop، Multi-selection و Keyboard Shortcuts
- مدیریت Permission و هماهنگی Workspace و Editor Session

جزئیات معماری: **docs/WORKSPACE_ARCHITECTURE.md**

### وضعیت واقعی قابلیت‌های توسعه‌ای و محدودیت‌ها

- **Cloud providers:** در حال حاضر فقط Google Drive پیاده‌سازی و قابل اتصال است. گزینه‌های OneDrive، Dropbox، MEGA و Box در رابط کاربری به‌صورت گزینه‌های آینده نمایش داده می‌شوند و هنوز فعال نیستند.
- **Agent:** منوی Agent فعلاً جایگاه نمایشی دارد؛ موتور اجرای Agent یا قابلیت‌های عملیاتی Agent در این نسخه وجود ندارد.
- **Plugin Manager:** افزونه‌های داخلی Remark و Rehype از طریق API ثبت و در Preview مصرف می‌شوند. API ثبت دکمه Toolbar تعریف شده، اما نمایش این دکمه‌ها هنوز به Toolbar متصل نشده است؛ بازارچه افزونه، نصب افزونه‌های ثالث و sandbox اجرای کد غیرقابل‌اعتماد وجود ندارد.
- **Settings Panel:** کامپوننت پنل تنظیمات مستقل فعلاً placeholder است؛ تنظیمات قابل استفاده مانند Theme و Typography از نوار ابزار بالایی انجام می‌شوند.
- **Export:** خروجی فعلی برنامه فایل Markdown با پسوند `.md` است؛ خروجی PDF، DOCX و HTML در این نسخه ارائه نمی‌شود.
- **Windows native files:** قابلیت Open with و File Association فقط در نسخه Electron ویندوز و برای `.md` و `.markdown` فعال است؛ محدودیت باز کردن فایل بومی ۵۰ مگابایت است. این قابلیت File Association در PWA وجود ندارد.
- **Update notifications:** بررسی نسخه جدید هنگام اجرای برنامه و در بازه‌های مشخص انجام می‌شود؛ نصب خودکار و اعلان تضمین‌شده پس از بسته شدن کامل برنامه وجود ندارد.

### 🎨 رابط کاربری

- طراحی کامل RTL.
- Themeهای Light، Dark، Sepia، Black & White، Navy & White و Graphite.
- ذخیره تنظیمات Theme، تنظیم Font Family، اندازه و رنگ متن.
- رابط کاربری سازگار با اسناد فارسی و انگلیسی.

### 🔧 قابلیت‌های اضافه‌شده در نسخه 2.8.0

**Update Notifications**
- بررسی آخرین GitHub Release پایدار هنگام اجرای برنامه.
- بررسی مجدد هنگام بازگشت پنجره به حالت visible/focus و هر ۶ ساعت.
- اعلان بومی Electron و اعلان Service Worker در PWA در صورت اعطای مجوز Notification.
- نوار اعلان داخلی با امکان باز کردن لینک دانلود نسخه جدید و تعویق یادآوری به مدت ۲۴ ساعت.
- جلوگیری از بررسی‌های هم‌زمان و حفظ اعلان موجود در خطاهای موقت شبکه.

**Layout & Editor**
- محاسبه نسبت Split View بر اساس ابعاد واقعی container و محدودسازی اندازه پنل‌ها.
- بهبود مدیریت Session خالی و مسیر reset سند.

**Performance & Stability**
- حفظ بهینه‌سازی‌های Preview، اصلاح Scroll Sync دوطرفه، کاهش هزینه شمارش خطوط، مدیریت Blob URL رسانه‌ها با LRU و یکپارچه‌سازی documentPersist ادغام‌شده در PR #74.
- حفظ قابلیت درج و نمایش ویدئوی MP4 اضافه‌شده در PR #70.

**Security & Maintenance**
- رفع ۲۶ هشدار امنیتی Dependabot و به‌روزرسانی وابستگی‌های غیرمستقیم در نسخه 2.7.2.

### 🛡️ Reliability & Security

- بهبود URL sanitization.
- مدیریت بهتر خطاهای Google Drive authentication.
- جلوگیری از retry نامحدود در درخواست‌ها.
- بهبود cleanup منابع در Editor و Preview.
- بهبود مدیریت Service Worker و Cache Update.
- اصلاح رفتار RTL/LTR در بخش‌های مختلف رابط کاربری.
- محافظت از تغییرات ذخیره‌نشده هنگام بستن یا ایجاد فایل جدید.

### 🛠️ تکنولوژی‌ها

- Core: React + TypeScript + Vite
- Styling: TailwindCSS + CSS Variables
- State Management: Zustand
- Markdown Engine: React-Markdown
- Plugins: Remark-GFM, Remark-Math, Rehype-KaTeX, Rehype-Prism-Plus
- Diagrams: Mermaid.js
- Testing: Vitest
- Linting: ESLint
- Formatting: Prettier
- Deployment: Vercel
- Desktop: Electron + electron-builder

### 📦 نصب و اجرا

~~~bash
npm install
npm run dev
npm run typecheck
npm run lint
npm run test
npm run build
npm run format
~~~

### 🐳 Docker

~~~bash
docker-compose up -d --build
~~~

### 🤝 مشارکت

قبل از ارسال Pull Request اجرای موارد زیر پیشنهاد می‌شود:

~~~bash
npm run lint
npm run typecheck
npm run test
npm run build
~~~

تمام تغییرات باید در Branch مستقل انجام شده و از طریق Pull Request بررسی شوند.

### 🛡️ Code signing policy

Free code signing provided by [SignPath.io](https://about.signpath.io), certificate by [SignPath Foundation](https://signpath.org/).

**وضعیت:** آماده‌سازی درخواست؛ پروژه هنوز توسط SignPath Foundation پذیرفته نشده و Installerهای فعلی همچنان بدون امضای SignPath هستند. جزئیات نقش‌ها، تأیید دستی و محدوده فایل‌های قابل امضا در [Code Signing Policy](docs/CODE_SIGNING_POLICY.md) آمده است.

### 🔐 Privacy Policy

سیاست حریم خصوصی و ارتباطات شبکه‌ای برنامه: [PRIVACY.md](PRIVACY.md)

### 📋 مستندات

- CHANGELOG.md — تاریخچه تغییرات
- docs/RELEASE_NOTES_v2.9.0.md — Release Notes نسخه 2.9.0
- docs/WINDOWS_FILE_ASSOCIATION.md — راهنمای Open with، فایل‌های بومی Windows و Save/Save As
- docs/RELEASE_NOTES_v2.8.0.md — Release Notes نسخه 2.8.0
- docs/RELEASE_NOTES_v2.7.2.md — Release Notes نسخه 2.7.2
- docs/RELEASE_NOTES_v2.7.1.md — Release Notes نسخه 2.7.1
- docs/RELEASE_NOTES_v2.7.0.md — Release Notes نسخه 2.7.0
- docs/UPDATE_NOTIFICATIONS.md — معماری و محدودیت‌های اعلان به‌روزرسانی
- docs/WORKSPACE_ARCHITECTURE.md — معماری Workspace
- docs/SECURITY_DEPENDENCY_REVIEW_2026-12-10.md — بررسی هشدارهای امنیتی وابستگی‌ها و محدودیت ارتقا
- docs/CODE_SIGNING_POLICY.md — سیاست امضای دیجیتال و نقش‌های تیم
- docs/SIGNPATH_SETUP.md — راهنمای درخواست و اتصال SignPath Foundation
- docs/RELEASE_TEMPLATE.md — قالب توضیحات Release همراه با وضعیت امضای دیجیتال
- SECURITY.md — سیاست امنیتی
- CONTRIBUTING.md — راهنمای مشارکت

### 📄 License

این پروژه تحت MIT License منتشر می‌شود.

برای جزئیات کامل به فایل LICENSE مراجعه کنید.
