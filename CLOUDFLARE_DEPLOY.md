# نشر منصة Forsa على Cloudflare (Pages & Workers)

## 1. تقسيم ملفات المشروع (Structure)

```text
forsa/
├── dist/                   <-- المجلد النهائي للرفع المباشر على Cloudflare (يُنشأ تلقائياً بـ npm run build)
│   ├── index.html          <-- نقطة الدخول
│   ├── _redirects          <-- إعادة توجيه مسارات React Router لمنع أخطاء 404
│   ├── _headers            <-- إعدادات الكاش والأمان على Cloudflare Edge
│   ├── assets/             <-- ملفات JS و CSS مقسمة (react-vendor, icons-vendor, وchunks كل صفحة)
│   └── images/             <-- جميع الصور مضغوطة وجاهزة
├── public/                 <-- الأصول الثابتة وملفات إعداد Cloudflare (_redirects, _headers, WebP, images)
├── src/                    <-- كود المصدر (Pages, Components, Auth, Context, Data)
├── tests/                  <-- اختبارات الوحدة والبيانات
├── wrangler.jsonc          <-- ملف إعداد Cloudflare Workers Static Assets / Wrangler
├── vite.config.ts          <-- إعداد تقسيم الـ chunks وبناء الإنتاج
└── package.json            <-- أوامر البناء والنشر
```

---

## 2. طرق الرفع على Cloudflare

### الطريقة الأولى: الرفع المباشر (Drag & Drop) — الأسرع
1. شغّل أمر البناء من داخل مجلد `forsa`:
   ```bash
   npm run build
   ```
2. افتح لوحة تحكم **Cloudflare Dashboard** ← **Workers & Pages** ← **Create** ← **Pages** ← **Upload assets**.
3. اسحب وارفع **مجلد `dist/` فقط** (`c:\Users\ahmed\Downloads\forsa\forsa\dist`) — **لا ترفع** `node_modules` أو `src`.

### الطريقة الثانية: الربط التلقائي عبر GitHub (Cloudflare Pages)
1. ارفع المشروع على GitHub (تأكد أن `node_modules` و `dist` متجاهلين عبر `.gitignore`).
2. في إعدادات بناء **Cloudflare Pages**:
   - **Root directory**: `forsa` (إذا كان المستودع يحتوي على المجلد الخارجي، أو اتركه `/` إذا رفعت محتويات `forsa` مباشرة)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node version**: `20` أو أحدث (متاح عبر متغير بيئة `NODE_VERSION=20`)

### الطريقة الثالثة: النشر عبر CLI (`Wrangler`)
- لنشر **Cloudflare Pages**:
  ```bash
  npm run deploy:pages
  ```
- لنشر **Cloudflare Workers (Static Assets)** باستخدام `wrangler.jsonc`:
  ```bash
  npm run deploy:workers
  ```
