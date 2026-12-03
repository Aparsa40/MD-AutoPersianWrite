# تاریخچه تغییرات (Changelog)

تمامی تغییرات قابل توجه پروژه در این فایل مستند می‌شوند.

این پروژه از الگوی Semantic Versioning استفاده می‌کند.

## Versioning Policy

نسخه‌ها بر اساس الگوی زیر شماره‌گذاری می‌شوند:

### MAJOR.MINOR.PATCH

- **MAJOR:** تغییرات اساسی و ناسازگار در API، معماری یا قراردادهای اصلی پروژه.
- **MINOR:** اضافه شدن قابلیت‌های جدید بدون شکستن قابلیت‌های قبلی.
- **PATCH:** رفع Bug، اصلاحات کوچک و تغییرات سازگاری بدون اضافه شدن قابلیت اصلی جدید.

---

## [2.9.0] - 2026-12-02

### Added

- افزودن پشتیبانی Native برای باز کردن فایل‌های `.md` و `.markdown` از Windows Explorer و پنجره Open بومی برنامه.
- ثبت File Association در سطح کاربر (HKCU) و معرفی برنامه در فهرست Open with بدون تغییر اجباری برنامه پیش‌فرض.
- پشتیبانی از چند فایل و Session مستقل، Single Instance و ذخیره مستقیم روی مسیر اصلی فایل.
- Save As یک کپی مستقل در مسیر جدید می‌سازد و Session فعال را به نسخه کپی‌شده متصل می‌کند؛ فایل اصلی در مسیر قبلی بدون تغییر باقی می‌ماند.
- اعتبارسنجی پسوند و محدودیت اندازه ۵۰ مگابایت برای باز کردن فایل‌های بومی.

### Improved

- ذخیره اتمیک فایل با فایل موقت و Rename.
- حفظ Session و محتوای ذخیره‌نشده در صورت لغو Save As هنگام بستن تب.
- ایجاد شناسه مستقل برای نسخه Save As و حفظ نگاشت فایل اصلی؛ جلوگیری از اینکه Session دیگر روی نسخه کپی‌شده بنویسد.
- نرمال‌سازی مسیرهای Windows با `path.win32` مستقل از سیستم‌عامل میزبان تا تست‌های Windows روی Linux CI نیز نتیجه یکسان داشته باشند.
- استفاده از Native Open Dialog در نسخه Electron و حفظ File Input برای مرورگر.

### Security

- نگهداری مسیر فایل در Main Process و انجام عملیات از طریق IPC محدودشده preload؛ حفظ `contextIsolation` و غیرفعال بودن `nodeIntegration`.
- حذف فقط کلیدهای رجیستری متعلق به برنامه هنگام Uninstall.

### Validation

- `git diff --check`: موفق.
- `npm run lint`: موفق.
- `npm run typecheck`: موفق.
- `npm test -- --maxWorkers=1`: پس از اصلاح تکمیلی، شش فایل تست و ۴۰ تست موفق.
- `npm run build`: موفق؛ با هشدار شناخته‌شده Chunk بزرگ و Import دوگانه Mermaid.
- `npm run electron:build`: ساخت Installer پس از اصلاحات تکمیلی در حال اجراست؛ خروجی نهایی Release باید از Tag نهایی ساخته شود.
- PR #77 با Merge commit `28694540ac9b57ed31a5be2f1e6359b97e0d5a95` ادغام شد؛ CI روی Node.js 20 و 22، تست‌ها، Build و CodeQL موفق بودند.
- اصلاح تکمیلی نرمال‌سازی مسیرهای Windows/POSIX در `electron/fileUtils.mjs` و تست آن در `electron/fileUtils.test.mjs` در اعتبارسنجی محلی موفق بوده و در انتظار PR تکمیلی و CI است.
- تست دستی Windows برای Open with و جریان‌های Save/Save As و ساخت Installer نهایی از Tag هنوز باقی مانده‌اند.

---

## [2.8.0] - 2026-12-01

### Added

- افزودن سازوکار بررسی آخرین GitHub Release و اعلان به‌روزرسانی هنگام اجرای برنامه؛ جزئیات در docs/UPDATE_NOTIFICATIONS.md ثبت شده است.
- افزودن نوار اعلان با امکان باز کردن صفحه/فایل دانلود نسخه جدید و تعویق یادآوری به مدت ۲۴ ساعت.

### Improved

- محاسبه نسبت Split View بر اساس ابعاد واقعی container و محدودسازی اندازه پنل‌ها.
- بهبود مدیریت Session خالی و کاهش پردازش غیرضروری در مسیر reset سند.

---

## [2.7.2] - 2026-11-29

### Performance and Stability

- ثبت بهینه‌سازی‌های Preview، اصلاح Scroll Sync دوطرفه، کاهش هزینه شمارش خطوط، مدیریت Blob URL رسانه‌ها با LRU و یکپارچه‌سازی documentPersist که در PR #74 ادغام شدند.

### Security

- رفع ۲۶ هشدار امنیتی Dependabot با به‌روزرسانی dependency tree در `package-lock.json`.
- اعمال overrides برای `katex >=0.18.2` و `minimatch >=11.0.1` جهت رفع آسیب‌پذیری‌های گزارش‌شده در وابستگی‌های غیرمستقیم.
- ثبت قابلیت درج و نمایش ویدئوی MP4 در Markdown که در PR #70 به شاخه اصلی اضافه شد.
- تثبیت نسخه Patch برابر `2.7.2` در متادیتای پکیج.

### Validation

طبق گزارش PR #75: `npm audit` با صفر آسیب‌پذیری، lint، typecheck، چهار مجموعه/۲۲ تست و production build موفق گزارش شده‌اند.

---

## [2.7.1] - 2026-10-02

### Fixed

#### Editor & Preview Scroll Synchronization

- Fixed synchronization issues between Editor and Live Preview scrolling.
- Improved split-view viewport coordination.
- Improved scrolling reliability in long Markdown documents.

### Improved

- Improved stability of editor and preview interaction.

### Documentation

- Updated version metadata for the patch release.

### Validation

- TypeScript validation
- Lint
- Tests
- Production Build

---
## [2.7.0] - 2026-09-27

### Added

#### Markdown Media Support

- اضافه شدن قابلیت درج تصاویر در Markdown Editor.
- نمایش صحیح تصاویر در Live Preview.
- حفظ ساختار Markdown هنگام Insert Media.
- هماهنگی رسانه‌های Markdown با سند ذخیره‌شده.

### Improved

- بهبود تجربه کاربر هنگام کار با محتوای رسانه‌ای در Editor و Preview.

### Documentation

- به‌روزرسانی README برای قابلیت Media Support.
- اضافه شدن Release Notes نسخه 2.7.0.

### Validation

- TypeScript validation
- Lint
- Tests
- Production Build

---

## [2.6.0] - 2026-08-25

### Added

#### Workspace

- اضافه شدن معماری `WorkspaceProvider` برای جداسازی UI از Storage.
- تکمیل Workspace Manager و Workspace Explorer.
- پشتیبانی از Local Workspace بر پایه File System Access API.
- اضافه شدن Cloud Workspace architecture با Google Drive provider.
- اضافه شدن عملیات Create File / Folder، Rename، Delete، Copy، Move و Refresh.
- اضافه شدن Contextual Toolbar، Hover actions، Multi-selection، Keyboard shortcuts و Drag/Drop.
- همگام‌سازی عملیات فایل با Editor sessions.

#### Cloud Provider Architecture

- اضافه شدن قرارداد رفتاری مشترک `WorkspaceProvider`.
- اضافه شدن `LocalWorkspaceProvider` برای Local Storage.
- اضافه شدن `GoogleDriveProvider` برای Google Drive.
- اضافه شدن `providerRegistry` برای مدیریت Cloud Providerها.
- جداسازی Workspace UI از جزئیات Storage و API.

### Improved

#### Workspace UX

- بهبود نمایش درخت فایل‌ها و پوشه‌ها و نمایش سطح اول Workspace به شکل مرتب.
- بهبود Hover information و Contextual actions برای پوشه‌ها و فایل‌ها.
- بهبود باز و بسته شدن Workspace Manager و قابلیت Resize.
- بهبود Session synchronization پس از Rename/Delete/Move/Copy.
- مدیریت بهتر Permission و خطاهای Local File System.
- بهبود مسیر Google Drive برای Pagination، Cache، Retry و Authentication.

#### RTL Layout

- اصلاح جایگاه Workspace در سمت راست رابط RTL.
- اصلاح ترتیب Editor و Preview در Split View.
- اصلاح ترتیب بصری Toolbar و منوها برای چیدمان RTL.
- حفظ مستقل بودن جهت چیدمان پنل‌ها از منطق تشخیص RTL/LTR متن.

#### Reliability

- بهبود نصب optional dependencies در محیط Linux/Vercel.
- هماهنگی نسخه `2.6.0` در `package.json` و `package-lock.json`.
- CI با Node.js 20 و 22 و اعتبارسنجی Production Build.

### Fixed

- رفع چیدمان چپ/راست Workspace، Editor و Preview در رابط RTL.
- جلوگیری از خروج Contextual Workspace menu از محدوده پنل پس از اصلاح Layout.
- حفظ منطق تشخیص و نمایش مستقل متن فارسی و انگلیسی هنگام تغییر ترتیب پنل‌ها.

### Documentation

- به‌روزرسانی `README.md` برای معرفی کامل قابلیت‌های نسخه `2.6.0`.
- اضافه شدن `docs/RELEASE_NOTES_v2.6.0.md`.
- به‌روزرسانی این فایل با قابلیت‌های Workspace، Provider architecture و RTL layout.

### Validation

- GitHub Actions CI با Node.js 20 و 22: موفق.
- CodeQL: بدون Alert جدید در تغییرات مرتبط.
- Vercel Preview: موفق.
- Production build: موفق.

> مسیر Google Drive از نظر معماری و Build در این Release یکپارچه شده است؛ تست عملیاتی حساب Google Drive به دسترسی و تنظیمات حساب کاربر وابسته است.

---

## [2.5.1] - 2026-08-23

### Fixed

- تثبیت مسیر رندر Mermaid و جلوگیری از تبدیل منبع خام Mermaid توسط `rehype-prism-plus`.
- حفظ `data-mermaid-source` روی code node و استفاده از منبع اصلی در `PreviewPane` برای جلوگیری از خطاهایی مانند `Syntax error in text` و `[object Object]`.
- اصلاح زنجیره Mermaid/Prism بدون غیرفعال کردن Syntax Highlighting برای زبان‌های معمولی.

### Added

- اضافه شدن قابلیت **تازه‌سازی برنامه و اسناد** از طریق منوی File.
- امکان بازخوانی محتوای فایل‌های Workspace باز از طریق `FileSystemFileHandle` و همگام‌سازی session و editor state.

### Validation

- CI با Node.js 20 و 22 برای lint، typecheck، test و build اجرا می‌شود.
- Vercel deployment نیز باید برای Pull Request نسخه 2.5.1 موفق باشد.

---

## [2.2.2] - 2026-08-16

### Added

#### Markdown Starter Document

- جایگزینی محتوای اولیه Editor با یک سند جامع Markdown برای معرفی و آزمایش قابلیت‌های اصلی برنامه.
- اضافه شدن نمونه‌های Heading، قالب‌بندی متن، لیست‌های نامرتب و مرتب، Task List، لینک، تصویر، جدول، Code Block، Math، Mermaid و Footnote به سند پیش‌فرض.

#### Application Guide

- تبدیل بخش «درباره برنامه» به «راهنمای برنامه».
- اضافه شدن راهنمای کاربردی قابلیت‌های Editor و Preview.
- اضافه شدن نمونه‌های قابل مشاهده برای لیست‌ها، جدول، کد، Markdown و قابلیت‌های مرتبط.

### Improved

- بهبود متن و گزینه‌های منوی Help برای دسترسی مستقیم به راهنمای برنامه.
- بهبود تجربه اولیه کاربر با نمایش یک سند نمونه کامل هنگام اجرای برنامه.
- اصلاح رندر Live Preview برای نمایش صحیح لیست‌های unordered و ordered.
- پشتیبانی بهتر از Task List در Preview با حفظ ساختار ویژه آن.

### Fixed

- رفع مشکل ناپدید شدن markerهای لیست Markdown در Preview.
- علت اصلی: Tailwind CSS Preflight استایل پیش‌فرض `ul` و `ol` را reset می‌کند و پروژه نیز از `@tailwindcss/typography` استفاده نمی‌کند؛ بنابراین markerهای لیست در DOM وجود داشتند اما قابل مشاهده نبودند.
- برای جلوگیری از وابستگی به رفتار CSS خارجی، `ul` و `ol` در `PreviewPane` با استایل‌های صریح Markdown render می‌شوند.

### Documentation

- ثبت تغییرات نسخه `2.2.2` در `CHANGELOG.md`.

### Validation

- GitHub Actions CI با Node.js 20 و 22: موفق.
- `npm run lint`: موفق.
- `npm run typecheck`: موفق.
- `npm run test`: موفق.
- `npm run build`: موفق.
- CodeQL برای commit نهایی release در زمان merge در حال اجرا بود و باید نتیجه نهایی آن نیز بررسی شود.

---

## [2.2.0] - 2026-08-15

### Added

#### Progressive Web App (PWA)

- اضافه شدن پشتیبانی کامل از نصب برنامه به عنوان Progressive Web App.
- اضافه شدن `manifest.json` شامل نام، نام کوتاه، توضیحات، رنگ پوسته و تنظیمات نمایش برنامه.
- اضافه شدن پشتیبانی از حالت `standalone` برای اجرای برنامه مشابه یک نرم‌افزار مستقل.
- اضافه شدن تنظیمات `RTL` و زبان فارسی در PWA Manifest.
- اضافه شدن آیکون‌های PWA در اندازه‌های `192x192` و `512x512`.
- اضافه شدن `maskable` icon support برای سازگاری بهتر آیکون برنامه با سیستم‌عامل‌ها و Launcherهای مختلف.
- اضافه شدن Service Worker برای مدیریت Cache و lifecycle برنامه.
- اضافه شدن ثبت خودکار Service Worker هنگام بارگذاری برنامه.
- اضافه شدن مدیریت نسخه Cache با شناسه نسخه برنامه.
- اضافه شدن حذف Cacheهای قدیمی هنگام فعال شدن نسخه جدید Service Worker.
- اضافه شدن `skipWaiting()` و `clients.claim()` برای فعال‌سازی سریع‌تر نسخه جدید Service Worker.
- اضافه شدن fallback اولیه از Cache برای منابع استاتیک PWA.

### Improved

#### Application Installation

- بهبود قابلیت نصب برنامه روی سیستم‌عامل‌ها و مرورگرهای سازگار با PWA.
- بهبود اطلاعات نمایش داده‌شده هنگام نصب برنامه از طریق Manifest.
- هماهنگ‌سازی `theme-color` بین HTML و PWA Manifest.
- بهبود تجربه اجرای برنامه در حالت standalone.

#### Dependency Security

- به‌روزرسانی `postcss` به نسخه `8.5.26`.
- به‌روزرسانی dependency غیرمستقیم `nanoid` به نسخه `3.3.18`.
- رفع آسیب‌پذیری امنیتی گزارش‌شده برای نسخه‌های قدیمی `nanoid`.
- وضعیت `npm audit` به `0 vulnerabilities` رسید.

### Fixed

- رفع آسیب‌پذیری High Severity مربوط به `nanoid` که از طریق dependency chain مربوط به `postcss` در پروژه وجود داشت.
- حذف dependency vulnerability باقی‌مانده پس از نصب و بررسی dependencyهای پروژه.

### Documentation

- به‌روزرسانی مستندات پروژه برای قابلیت PWA.
- ثبت تغییرات نسخه `2.2.0` در `CHANGELOG.md`.

### Validation

نسخه `2.2.0` با بررسی‌های زیر اعتبارسنجی شده است:

- `npm run format`
- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run build`
- `npm audit`

نتایج فعلی:

- TypeScript typecheck: موفق
- Tests: `11 passed`
- Production build: موفق
- Security audit: `0 vulnerabilities`
- ESLint: موفق، با یک warning مربوط به ناسازگاری نسخه TypeScript با `@typescript-eslint`
- Vite build: موفق، با warning مربوط به بزرگ بودن برخی JavaScript chunks

---

## [2.1.0] - 2026-08-13

### Added

#### Editor / Preview Synchronization

- اضافه شدن سیستم همگام‌سازی دوطرفه Scroll بین Editor و Preview.
- اضافه شدن انتقال Preview به بخش متناظر هنگام کلیک یا جابه‌جایی Cursor در Editor.
- اضافه شدن انتقال تقریبی Editor به بخش متناظر هنگام پیمایش Preview.
- اضافه شدن metadata مربوط به شماره خطوط Markdown به عناصر قابل پیمایش Preview.

#### Resizable Layout

- اضافه شدن Splitter قابل Drag بین Editor و Preview.
- امکان تغییر نسبت اندازه Editor و Preview.
- پشتیبانی از تغییر اندازه پنل‌ها در حالت افقی و عمودی.

#### View Modes

- اضافه شدن حالت نمایش همزمان Editor و Preview.
- اضافه شدن حالت Editor Only.
- اضافه شدن حالت Preview Only.
- اضافه شدن انتخاب Orientation افقی.
- اضافه شدن انتخاب Orientation عمودی.

#### Outline / Headings

- اضافه شدن ابزار Outline برای نمایش Headingهای سند.
- اضافه شدن امکان ناوبری سریع‌تر در اسناد Markdown طولانی.

#### File Management

- اضافه شدن گزینه Insert File به منوی File.
- امکان انتخاب فایل متنی از سیستم کاربر و وارد کردن محتوای آن در Editor.
- پشتیبانی اولیه از فایل‌های متنی زیر:
  - `.md`
  - `.markdown`
  - `.txt`
  - `.text`

#### Paste Processing

- اضافه شدن پردازش HTML موجود در Clipboard.
- اضافه شدن تبدیل Rich Text و HTML به Markdown هنگام Paste در صورت امکان.
- حفظ Markdown به عنوان فرمت اصلی محتوای Editor.

### Improved

- بهبود تجربه کار با Editor و Live Preview.
- بهبود ارتباط ساختاری بین خطوط Markdown و عناصر Preview.
- بهبود ناوبری در اسناد طولانی.
- بهبود انعطاف‌پذیری Layout.
- بهبود قابلیت استفاده از Editor برای محتوای فارسی و ترکیبی RTL/LTR.

### Fixed

- اصلاح حلقه به‌روزرسانی مربوط به ثبت `textareaRef` در Editor.
- جلوگیری از خطای `Maximum update depth exceeded` هنگام Mount شدن Editor.
- اصلاح مدیریت Reference مربوط به `textarea`.
- جلوگیری از ایجاد Loop در همگام‌سازی Scroll بین Editor و Preview.

### Documentation

- به‌روزرسانی `README.md` برای معرفی قابلیت‌های نسخه `2.1.0`.
- ثبت تغییرات نسخه `2.1.0` در `CHANGELOG.md`.

---

## [2.0.0] - Final Specification Release

### Added

- معماری ماژولار با React و Vite.
- پیش‌نمایش زنده Markdown با پشتیبانی از سیستم Debounce جهت بهبود Performance.
- رندرینگ فرمول‌های ریاضی پیچیده از طریق KaTeX.
- پشتیبانی بومی از دایاگرام‌های Mermaid با تطابق رنگ و تم برنامه.
- سیستم هوشمند Syntax Highlighting برای بلاک‌های کد.
- پنل‌های تنظیمات پیشرفته شامل فونت، رنگ و تم نوری.
- پشتیبانی از تم‌های Light, Dark و Sepia.
- سیستم Plugin Manager پایه برای قابلیت توسعه در نسخه‌های آتی.
- مستندات Docker و CI/CD.
- پشتیبانی اولیه از اجرای پروژه به صورت PWA.
