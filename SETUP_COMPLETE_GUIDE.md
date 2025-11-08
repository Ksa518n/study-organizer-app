# 🚀 دليل الإعداد الكامل - منظم الدراسة

## 📋 جدول المحتويات
1. [إعداد نظام OTP في Supabase](#إعداد-نظام-otp)
2. [إنشاء قاعدة البيانات](#إنشاء-قاعدة-البيانات)
3. [تطبيق معايير الأمان](#معايير-الأمان)
4. [إضافة عارض PDF والملفات](#عارض-الملفات)
5. [التحسينات المستقبلية](#التحسينات-المستقبلية)

---

## 🔐 إعداد نظام OTP

### الخطوة 1: تحديث قالب البريد الإلكتروني

1. اذهب إلى Supabase Dashboard
2. **Authentication** → **Email Templates**
3. اختر **Magic Link** template
4. استبدل المحتوى بالتالي:

```html
<h2 dir="rtl">رمز التحقق الخاص بك</h2>
<p dir="rtl">استخدم الرمز التالي لتسجيل الدخول إلى حسابك:</p>

<div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
  <h1 style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1f2937; margin: 0;">
    {{ .Token }}
  </h1>
</div>

<p dir="rtl" style="color: #6b7280; font-size: 14px;">
  هذا الرمز صالح لمدة ساعة واحدة فقط.
</p>

<p dir="rtl" style="color: #ef4444; font-size: 14px; margin-top: 20px;">
  ⚠️ لا تشارك هذا الرمز مع أي شخص!
</p>
```

### الخطوة 2: تفعيل Email Confirmations

1. **Authentication** → **Settings**
2. تأكد من تفعيل **Enable email confirmations**
3. احفظ التغييرات

### الخطوة 3: إضافة Redirect URLs

1. **Authentication** → **URL Configuration**
2. في **Redirect URLs**، أضف:
   ```
   https://your-app.replit.app/email-confirmation
   https://your-app.replit.app/
   ```

---

## 💾 إنشاء قاعدة البيانات

### تنفيذ Schema الكامل

1. اذهب إلى **SQL Editor** في Supabase
2. انسخ محتوى ملف `supabase_database_schema.sql`
3. اضغط **Run** لتنفيذ كل الجداول و RLS policies

### الجداول المنشأة

سيتم إنشاء 7 جداول:

| الجدول | الوصف |
|--------|-------|
| `user_profiles` | معلومات المستخدمين |
| `user_stats` | إحصائيات الدراسة |
| `user_achievements` | الإنجازات والمكافآت |
| `subjects` | المواد الدراسية |
| `notes` | الملاحظات |
| `files` | الملفات المرفوعة |
| `tasks` | المهام والواجبات |

### Row Level Security (RLS)

✅ كل جدول محمي بـ RLS  
✅ المستخدمون يرون بياناتهم فقط  
✅ سياسات SELECT, INSERT, UPDATE, DELETE

---

## 🔒 معايير الأمان (OWASP 2025)

### 1. Session Management

#### في Supabase (تلقائي)
- ✅ JWT tokens with 1 hour expiry
- ✅ Refresh tokens مع rotation
- ✅ Secure cookie flags (HttpOnly, Secure, SameSite)

#### في التطبيق
```javascript
// Session timeout مطبّق تلقائياً
// Supabase يدير الـ sessions بشكل آمن

// إعادة توليد session عند login
await supabase.auth.signInWithPassword(...)
// Session جديد يتم إنشاؤه تلقائياً
```

### 2. Input Validation

#### Frontend Validation (موجود)
```typescript
// استخدام Zod schemas في جميع النماذج
const loginSchema = z.object({
  email: z.string().email("البريد الإلكتروني غير صحيح"),
  password: z.string().min(6, "كلمة المرور قصيرة جداً"),
});
```

#### Backend Validation (موصى به)
في `server/routes.ts`:
```typescript
import { z } from 'zod';

// Validate all inputs server-side
app.post('/api/notes', async (req, res) => {
  const noteSchema = z.object({
    title: z.string().min(1).max(200),
    content: z.string().max(10000),
    subjectId: z.string().uuid(),
  });

  try {
    const data = noteSchema.parse(req.body);
    // Process validated data
  } catch (error) {
    res.status(400).json({ error: 'Invalid input' });
  }
});
```

### 3. HTTP Security Headers

أضف في `server/index.ts`:

```typescript
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://*.supabase.co"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
}));
```

**تثبيت helmet:**
```bash
npm install helmet
```

### 4. Rate Limiting

أضف في `server/index.ts`:

```typescript
import rateLimit from 'express-rate-limit';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  message: 'محاولات كثيرة جداً. حاول مرة أخرى لاحقاً.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply to login/signup
app.post('/api/login', loginLimiter, async (req, res) => {
  // ...
});
```

**تثبيت express-rate-limit:**
```bash
npm install express-rate-limit
```

### 5. XSS Protection

✅ **React محمي تلقائياً** من XSS  
✅ **لا تستخدم `dangerouslySetInnerHTML`** أبداً بدون sanitization

إذا احتجت لاستخدامه:
```typescript
import DOMPurify from 'dompurify';

<div dangerouslySetInnerHTML={{ 
  __html: DOMPurify.sanitize(userInput) 
}} />
```

### 6. CSRF Protection

✅ Supabase يستخدم JWT في headers (محمي من CSRF)  
✅ SameSite=Strict cookies

### 7. Password Security

✅ Supabase يستخدم bcrypt تلقائياً  
✅ Password requirements:
- Min 6 characters (يُنصح بـ 12+)
- Uppercase + lowercase + numbers

---

## 📄 عارض PDF والملفات

### تثبيت المكتبات

```bash
npm install react-pdf pdfjs-dist
npm install @cyntler/react-doc-viewer
```

### إعداد React-PDF

في `vite.config.ts`:
```typescript
import { defineConfig } from 'vite';

export default defineConfig({
  // ... existing config
  optimizeDeps: {
    include: ['react-pdf', 'pdfjs-dist'],
  },
});
```

### مثال استخدام PDF Viewer

```typescript
import { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Configure worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

export function PDFViewer({ file }: { file: string }) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);

  return (
    <div className="pdf-viewer">
      <Document
        file={file}
        onLoadSuccess={({ numPages }) => setNumPages(numPages)}
      >
        <Page pageNumber={pageNumber} />
      </Document>
      <div className="controls">
        <button 
          disabled={pageNumber <= 1}
          onClick={() => setPageNumber(pageNumber - 1)}
        >
          السابق
        </button>
        <span>صفحة {pageNumber} من {numPages}</span>
        <button
          disabled={pageNumber >= numPages}
          onClick={() => setPageNumber(pageNumber + 1)}
        >
          التالي
        </button>
      </div>
    </div>
  );
}
```

### مثال File Viewer (جميع الصيغ)

```typescript
import DocViewer, { DocViewerRenderers } from "@cyntler/react-doc-viewer";
import "@cyntler/react-doc-viewer/dist/index.css";

export function FileViewer({ fileUrl }: { fileUrl: string }) {
  const docs = [{ uri: fileUrl }];

  return (
    <DocViewer 
      documents={docs} 
      pluginRenderers={DocViewerRenderers}
      config={{
        header: {
          disableHeader: false,
          disableFileName: false,
        }
      }}
      style={{ height: "600px" }}
    />
  );
}
```

### الصيغ المدعومة

**React-PDF:**
- ✅ PDF

**@cyntler/react-doc-viewer:**
- ✅ PDF, DOCX, XLSX, PPTX
- ✅ PNG, JPEG, JPG, GIF
- ✅ TXT, CSV

---

## 🎨 التحسينات المستقبلية

### 1. تحسين الألوان

في `client/src/index.css`، قم بتحديث:

```css
:root {
  /* Primary: أزرق حديث */
  --primary: 217 91% 60%;
  --primary-foreground: 0 0% 100%;

  /* Accent: أخضر دافئ */
  --accent: 142 76% 36%;
  --accent-foreground: 0 0% 100%;

  /* Success */
  --success: 142 76% 36%;
  --success-foreground: 0 0% 100%;

  /* Warning */
  --warning: 38 92% 50%;
  --warning-foreground: 0 0% 100%;
}
```

### 2. أيقونات محسّنة

استخدم مكتبات أيقونات حديثة:
```bash
npm install @tabler/icons-react
npm install @phosphor-icons/react
```

### 3. رسوم متحركة (Animations)

```bash
npm install framer-motion
```

مثال:
```typescript
import { motion } from 'framer-motion';

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
>
  {content}
</motion.div>
```

### 4. التحقق بخطوتين (2FA)

```typescript
// Using TOTP with Supabase
const { data, error } = await supabase.auth.mfa.enroll({
  factorType: 'totp',
});

// Display QR code to user
const qrCode = data.totp.qr_code;

// Verify
await supabase.auth.mfa.verify({
  factorId: data.id,
  code: userEnteredCode,
});
```

### 5. Offline Support

```bash
npm install workbox-webpack-plugin
```

في `vite.config.ts`:
```typescript
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'منظم الدراسة',
        short_name: 'منظم الدراسة',
        theme_color: '#ffffff',
      },
    }),
  ],
});
```

---

## ✅ Checklist النهائي

### قبل الإطلاق

- [ ] تحديث قالب البريد الإلكتروني في Supabase
- [ ] تنفيذ SQL Schema الكامل
- [ ] إضافة Redirect URLs
- [ ] تثبيت helmet للـ security headers
- [ ] تثبيت rate-limit للحماية
- [ ] اختبار OTP system
- [ ] اختبار جميع النماذج
- [ ] اختبار Dark Mode
- [ ] اختبار على الهاتف
- [ ] مراجعة جميع رسائل الأخطاء

### بعد الإطلاق

- [ ] مراقبة الأخطاء (Sentry)
- [ ] تحليلات الاستخدام (Google Analytics)
- [ ] نسخ احتياطية منتظمة
- [ ] تحديثات أمنية شهرية
- [ ] اختبار الأداء

---

## 📞 الدعم والموارد

### توثيق مفيد

- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [OWASP Top 10 2025](https://owasp.org/www-project-top-ten/)
- [React PDF Docs](https://react-pdf.org/)
- [React Security Best Practices](https://snyk.io/blog/10-react-security-best-practices/)

### فيديوهات تعليمية

- [Supabase OTP Authentication](https://www.youtube.com/results?search_query=supabase+otp)
- [React Security](https://www.youtube.com/results?search_query=react+security+best+practices)

---

**آخر تحديث:** نوفمبر 2025  
**الإصدار:** 2.0 (OTP Enabled)

🌟 **نتمنى لك التوفيق في مشروعك!** 🌟
