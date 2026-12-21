# بررسی امنیت وابستگی‌ها — به‌روزرسانی 2026-12-22

## خلاصه وضعیت

این بررسی روی شاخه `fix/security-glob-minimatch-2026-12-10` انجام شده است. شاخه از commit `fdab0ef6d05a461eea5c738ee9c67ba55642b722` منشعب شده و `main` دست‌نخورده مانده است.

| Advisory | وابستگی مشاهده‌شده | نتیجه این بررسی |
|---|---|---|
| `GHSA-3924-r96c-gp9w` — minimatch | `minimatch 11.0.9` | نسخه آسیب‌پذیر با `11.0.13` جایگزین شد؛ overrideها برای حفظ سازگاری API شاخه‌های قدیمی محدود شدند. |
| `GHSA-c6wh-w8c3-cv3g` — glob | `glob 7.2.3` در زنجیره بسته‌بندی Electron | هشدار در Dependency Graph باقی می‌ماند. تحمیل `glob 14` ناسازگار است؛ آزمون رفتار توصیف‌شده در نسخه 7.2.3 بازتولید نشد، اما این مورد هنوز remediation کامل upstream ندارد. |

## 1. minimatch — GHSA-3924-r96c-gp9w

### مسیر و علت

در وضعیت اولیه، override سراسری `minimatch >=11.0.1` نسخه `11.0.9` را حتی به مصرف‌کننده‌هایی تحمیل می‌کرد که قراردادشان برای نسخه‌های قدیمی‌تر نوشته شده بود. در نتیجه، `glob 7.2.3` با `minimatch 11.0.9` در تست عملی با خطای runtime در `glob.js` مواجه شد.

Advisory نسخه‌های `11.0.6` تا `11.0.9` را آسیب‌پذیر اعلام کرده و `11.0.10` را حداقل نسخه اصلاح‌شده معرفی می‌کند؛ lock فعلی پروژه نسخه `11.0.13` را resolve می‌کند.

### اصلاح انجام‌شده

- نسخه هدف برای مصرف‌کننده‌های شاخه جدید به `minimatch 11.0.13` تغییر کرد.
- برای مصرف‌کننده‌های API قدیمی، نسخه‌های سازگار حفظ شدند. این استثناها با selectorهای محدود به major همان مصرف‌کننده تعریف شده‌اند (برای نمونه `@electron/asar@3` و `glob@7`) تا majorهای آینده به‌اشتباه به نسخه قدیمی قفل نشوند:
  - `@electron/asar` و `glob`: `minimatch 3.1.5`
  - `@eslint/eslintrc`، `@humanwhocodes/config-array`، `eslint` و `dir-compare`: `minimatch 3.1.5`
  - `filelist`: `minimatch 5.1.9`
- `app-builder-lib`، `@electron/universal` و `@typescript-eslint/typescript-estree` از نسخه `11.0.13` استفاده می‌کنند.

### نتیجه قابل تأیید

خروجی `npm ls glob minimatch @electron/asar electron-builder --all` پس از اصلاح نشان داد:
- `app-builder-lib` از `minimatch 11.0.13` استفاده می‌کند.
- `@electron/universal` از `minimatch 11.0.13` استفاده می‌کند.
- `@typescript-eslint/typescript-estree` از `minimatch 11.0.13` استفاده می‌کند.
- `@electron/asar 3.4.1` و `glob 7.2.3` از `minimatch 3.1.5` استفاده می‌کنند.

این تغییر، نسخه آسیب‌پذیر `11.0.9` را از مسیرهای انتخاب‌شده حذف می‌کند و از تکرار خطای ناسازگاری API مشاهده‌شده جلوگیری می‌کند.

## 2. glob — GHSA-c6wh-w8c3-cv3g

### مسیر وابستگی

مسیرهای اصلی مشاهده‌شده در درخت وابستگی:

```text
electron-builder@26.18.1
└─ app-builder-lib@26.18.1
   └─ @electron/asar@3.4.1
      └─ glob@7.2.3
         └─ minimatch@3.1.5
```

مسیر دیگری نیز از `electron-builder-squirrel-windows` و `temp → rimraf → glob 7.2.3` به همین نسخه می‌رسد.

### چرا override مستقیم انجام نشد؟

- `@electron/asar 3.4.1` به شاخه قدیمی `glob ^7` وابسته است و از API callback-based آن استفاده می‌کند.
- `glob 14` API متفاوتی دارد؛ تحمیل آن با override سراسری می‌تواند مسیر بسته‌بندی Electron را خراب کند.
- نسخه پایدار فعلی پروژه `electron-builder 26.18.1` است. مسیر جدیدتر مبتنی بر `@electron/asar 4` و `glob 14` در خط `electron-builder 27` قرار دارد؛ این خط در زمان بررسی هنوز alpha است و ارتقا به آن یک تغییر Major با ملاحظات ESM و پیکربندی است.
- بنابراین ارتقای اجباری `glob 7` به `glob 14` یا استفاده از نسخه alpha برای Release پایدار این برنامه انتخاب ایمنی نیست.

### آزمون رفتار در نسخه نصب‌شده

در مسیر داخلی زیر یک پوشه با نام دارای brace ساخته شد:

`test-artifacts/security-glob-minimatch/brace{root}`

در آن دو فایل `secret.txt` و `visible.txt` قرار گرفتند. با `glob 7.2.3` و وابستگی داخلی `minimatch 3.1.5`:

- اجرای `glob.sync('**/*.txt', { cwd, absolute: true, ignore: [absoluteSecretPath] })` فقط `visible.txt` را برگرداند.
- اجرای همان الگو با `ignore: ['secret.txt']` نیز فقط `visible.txt` را برگرداند.
- این آزمون رفتار خاص توصیف‌شده برای مسیر دارای brace را در نسخه نصب‌شده بازتولید نکرد.

نکته: در حالت خروجی نسبی، دادن یک ignore مطلق به glob 7 با مسیرهای نسبی match نمی‌شود؛ این رفتار با سناریوی مورد بحث یکسان نیست و نباید به‌عنوان اثبات رفع advisory تفسیر شود.

### وضعیت نهایی این هشدار

این نتیجه صرفاً نشان می‌دهد PoC محدود این بررسی روی `glob 7.2.3` بازتولید نشد. از آنجا که GitHub Advisory بازه نسخه‌ای گسترده‌تری را علامت‌گذاری می‌کند و نسخه اصلاح‌شده‌ای در شاخه 7 وجود ندارد، هشدار را رفع‌شده اعلام نمی‌کنیم. این مورد باید تا انتشار نسخه پایدار سازگار از زنجیره Electron و امکان مهاجرت کنترل‌شده، باز بماند.

## 3. Audit و اعتبارسنجی باقی‌مانده — 2026-12-22

### اصلاحات وابستگی

- `npm install --ignore-scripts` با Cache محلی در `test-artifacts/security-dependency-hardening/2026-12-22/npm-cache` اجرا شد تا `node_modules` با lock همگام شود؛ نسخه نصب‌شده `minimatch` از `11.0.10` به `11.0.13` رسید.
- `npm audit fix` بدون `--force` چهار بسته را اصلاح کرد: `semver 7.8.6`، `parse5 8.1.1`، `hast-util-from-html 2.1.0` و `entities 9.0.0`.
- چون `app-builder-lib` هنوز نسخه آسیب‌پذیر `semver 7.7.4` را به‌صورت nested نگه می‌داشت، override سراسری سازگار `semver: ^7.8.6` اضافه شد. بررسی درخت `semver` پس از آن موفق بود.
- بررسی درخت وابستگی‌ها نشان داد مصرف‌کننده‌های قدیمی همچنان `minimatch 3.1.5` یا `5.1.9` می‌گیرند و مسیرهای جدید از `11.0.13` استفاده می‌کنند.

### نتیجه نهایی npm audit

پس از اصلاحات غیر اجباری، `npm audit --json` تعداد **۷ آسیب‌پذیری High، صفر Moderate و صفر Critical** گزارش کرد. یافته‌ها در زنجیره بسته‌بندی Electron تجمیع شده‌اند:

- `@electron/osx-sign`
- `@electron/universal`
- `app-builder-lib`
- `dmg-builder`
- `electron-builder`
- `electron-builder-squirrel-windows`
- `plist`

علت مستقیم گزارش‌شده `plist <5.0.1` و advisory `GHSA-rwwr-mcmf-whxp` است. npm برای رفع این زنجیره `electron-builder@26.0.9` را پیشنهاد می‌کند؛ این کار مستلزم Downgrade از نسخه فعلی `26.18.1` و به‌عنوان تغییر Major علامت‌گذاری شده است. `npm audit fix --force` اجرا نشد؛ سازگاری Downgrade با Electron 44، زنجیره `app-builder-lib`، overrideهای minimatch و ساخت NSIS باید در یک کار مستقل بررسی شود.

بنابراین این شاخه **بدون هشدار امنیتی نیست** و نباید به‌عنوان رفع کامل تمام هشدارهای Dependency معرفی شود. هشدارهای قبلی minimatch در نسخه‌های آسیب‌پذیر و هشدارهای parse5، hast-util-from-html و semver در audit محلی فعلی باقی نماندند؛ زنجیره plist/Electron همچنان باز است.

### تست‌های محلی

- Vitest با `--pool=forks --maxWorkers=1 --reporter=verbose`: **۱۳ فایل و ۸۷ تست موفق**.
- توجه: Vitest به‌صورت پیش‌فرض تست‌های داخل `.worktrees/ai-workspace` را نیز کشف می‌کند؛ بنابراین نتیجه ۱۳ فایل شامل تست‌های Worktree محلی هم هست، نه فقط فایل‌های Track شده در شاخه فعلی.
- ESLint: موفق، بدون Warning یا Error.
- TypeScript: `tsc --noEmit` موفق.
- Production Build: موفق؛ ۲۳۰۷ ماژول تبدیل شد. هشدار Chunk بزرگ‌تر از ۱۵۰۰ kB و `INEFFECTIVE_DYNAMIC_IMPORT` مربوط به Mermaid باقی است.
- `npm ls` برای زنجیره minimatch/glob/Electron و semver پس از همگام‌سازی موفق شد.

### ساخت Installer ویندوز

Installer نهایی NSIS در این دور ساخته نشد. پس از نصب وابستگی‌ها با `--ignore-scripts`، فایل `node_modules/electron/dist/electron.exe` وجود نداشت. تلاش برای دریافت Runtime با `node_modules/electron/install.js` و Cache محلی آغاز شد، اما بدون پیشرفت قابل مشاهده باقی ماند و متوقف شد؛ هیچ Installer یا فایل خروجی خارج از Project Root ساخته نشد. ساخت Installer باید پس از آماده‌شدن Electron Runtime و با مسیر خروجی محلی در `test-artifacts/` تکرار شود.

---
## 4. تصمیم نسخه و انتشار

- نسخه `v2.9.0` در GitHub به‌عنوان Release پایدار منتشر شده است؛ تگ آن immutable است و Installer و `latest.yml` دارد.
- تغییرات امنیتی این شاخه در Release منتشرشده `v2.9.0` وجود ندارند.
- نسخه Patch پیشنهادی بعدی `2.9.1` است، اما تا تعیین تکلیف هشدار glob و موفقیت تست‌های نهایی، نباید آن را Release آماده انتشار اعلام کرد.
- در این مرحله package version، Git tag، GitHub Release، commit و push تغییر داده نشده‌اند.
