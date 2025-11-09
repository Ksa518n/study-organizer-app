# 🚀 دليل إعداد Study Organizer 3.0

## نظرة عامة

Study Organizer 3.0 هو نظام متقدم لإدارة الدراسة يتضمن:

✅ **نظام OTP بـ 6 أرقام** للتسجيل والدخول  
✅ **تكامل Google Calendar & Tasks** لمزامنة المهام تلقائيًا  
✅ **روابط مشاركة مؤقتة** مع انتهاء صلاحية تلقائي  
✅ **عارض ملفات موحد** لـ PDF, Office, صور، فيديو  
✅ **لوحة تحليلات** شاملة للنشاط الدراسي  
✅ **تذكيرات ذكية** عبر المتصفح  
✅ **مزامنة offline** مع IndexedDB  
✅ **غرف دراسة جماعية** مع دردشة فورية  
✅ **نظام أهداف دراسية** قابل للتتبع  
✅ **حماية متقدمة** ضد الهجمات الإلكترونية

---

## 📋 المتطلبات الأساسية

1. **حساب Supabase**: سجل في [supabase.com](https://supabase.com)
2. **مشروع Supabase**: أنشئ مشروع جديد
3. **حساب Google Cloud**: لتفعيل Google Calendar & Tasks API

---

## 🗄️ الخطوة 1: إعداد قاعدة البيانات

### 1.1 الوصول إلى محرر SQL

1. افتح لوحة تحكم Supabase
2. اذهب إلى **"SQL Editor"** في القائمة الجانبية
3. اضغط **"New Query"**

### 1.2 تنفيذ السكيما

1. افتح الملف `supabase_database_schema_v3.sql`
2. انسخ المحتوى كاملاً
3. الصقه في محرر SQL
4. اضغط **"Run"** لتنفيذ الأوامر

هذا سينشئ:
- 17 جدول لجميع الميزات
- سياسات RLS (Row Level Security) لحماية البيانات
- Triggers تلقائية لتحديث التواريخ
- Indexes لتحسين الأداء
- Real-time subscriptions للتعاون الفوري

---

## 🔑 الخطوة 2: إعداد متغيرات البيئة

### 2.1 احصل على مفاتيح Supabase

1. في لوحة تحكم Supabase، اذهب إلى **Settings > API**
2. انسخ:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **Anon/Public Key**: `eyJhbGciOi....`

### 2.2 أنشئ ملف `.env`

في جذر المشروع، أنشئ ملف `.env`:

```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# Email Configuration (للإرسال OTP)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Google OAuth (للتكامل مع Calendar & Tasks)
VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret

# Security
SESSION_SECRET=generate-random-32-char-string
CSRF_SECRET=generate-random-32-char-string

# App Configuration
VITE_APP_URL=http://localhost:5000
```

---

## 📧 الخطوة 3: إعداد إرسال البريد الإلكتروني

### 3.1 استخدام Gmail (موصى به للتطوير)

1. **تفعيل المصادقة الثنائية** على حساب Gmail
2. اذهب إلى [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
3. أنشئ **App Password** جديد
4. انسخ كلمة المرور (16 حرف)
5. ضعها في `EMAIL_PASS` في ملف `.env`

### 3.2 بدائل أخرى

- **SendGrid**: للإنتاج (مجاني حتى 100 بريد/يوم)
- **AWS SES**: للتطبيقات الكبيرة
- **Mailgun**: سهل الإعداد

---

## 🔗 الخطوة 4: إعداد Google Calendar & Tasks API

### 4.1 إنشاء مشروع Google Cloud

1. اذهب إلى [console.cloud.google.com](https://console.cloud.google.com)
2. أنشئ مشروع جديد
3. اذهب إلى **APIs & Services > Library**
4. فعّل:
   - **Google Calendar API**
   - **Google Tasks API**

### 4.2 إعداد OAuth Consent Screen

1. اذهب إلى **APIs & Services > OAuth consent screen**
2. اختر **External**
3. املأ:
   - **App name**: Study Organizer
   - **User support email**: بريدك
   - **Developer contact**: بريدك
4. اضغط **Save and Continue**

### 4.3 إنشاء OAuth Credentials

1. اذهب إلى **APIs & Services > Credentials**
2. اضغط **Create Credentials > OAuth client ID**
3. اختر **Web application**
4. أضف:
   - **Authorized JavaScript origins**: `http://localhost:5000`
   - **Authorized redirect URIs**: 
     - `http://localhost:5000/auth/google/callback`
     - `https://your-domain.com/auth/google/callback`
5. انسخ **Client ID** و **Client Secret**
6. ضعهما في ملف `.env`

---

## 📦 الخطوة 5: تثبيت الاعتماديات

```bash
npm install
```

سيتم تثبيت جميع المكتبات المطلوبة:
- `@supabase/supabase-js` - للاتصال بقاعدة البيانات
- `nodemailer` - لإرسال OTP عبر البريد
- `googleapis` - للتكامل مع Google
- `idb` - للمزامنة offline
- `recharts` - للرسوم البيانية
- `pdfjs-dist` - لعرض PDF
- وغيرها...

---

## 🚀 الخطوة 6: تشغيل التطبيق

```bash
npm run dev
```

سيفتح التطبيق على: `http://localhost:5000`

---

## 🔒 الخطوة 7: تفعيل Row Level Security

RLS مفعّل تلقائيًا عند تنفيذ السكيما، لكن تأكد من:

1. في لوحة Supabase، اذهب إلى **Authentication > Policies**
2. تحقق أن جميع الجداول لديها policies
3. يجب أن ترى policies مثل:
   - "Users can view their own subjects"
   - "Users can insert their own tasks"
   - إلخ...

---

## 🌐 الخطوة 8: إعداد Realtime (للغرف الدراسية)

1. في لوحة Supabase، اذهب إلى **Database > Replication**
2. تأكد أن `supabase_realtime` publication يتضمن:
   - `room_messages`
   - `room_members`
   - `tasks`
   - `notes`

إذا لم تكن موجودة، نفذ:
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE public.room_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.room_members;
```

---

## 🧪 الخطوة 9: اختبار الميزات

### اختبار OTP
1. سجل بحساب جديد
2. يجب أن يصلك OTP مكون من 6 أرقام على بريدك
3. أدخل الرمز للتحقق

### اختبار Google Sync
1. اذهب إلى الإعدادات
2. اضغط "ربط Google Calendar"
3. سجل دخول بحساب Google
4. أنشئ مهمة جديدة
5. تحقق من ظهورها في Google Calendar

### اختبار الروابط المؤقتة
1. أنشئ ملاحظة
2. اضغط "مشاركة"
3. حدد مدة الانتهاء (مثلاً 24 ساعة)
4. انسخ الرابط وافتحه في تبويب خفي
5. يجب أن ترى الملاحظة بدون تسجيل دخول

### اختبار غرف الدراسة
1. أنشئ غرفة دراسة جديدة
2. احصل على رمز الدعوة
3. افتح التطبيق في متصفح آخر (أو وضع خفي)
4. انضم للغرفة باستخدام الرمز
5. أرسل رسالة - يجب أن تظهر فورًا في كلا المتصفحين

---

## 🛡️ الخطوة 10: الأمان والحماية

التطبيق يتضمن:

✅ **CSRF Protection**: حماية ضد هجمات Cross-Site Request Forgery  
✅ **XSS Protection**: تنظيف جميع المدخلات  
✅ **Input Validation**: التحقق من صحة البيانات  
✅ **Rate Limiting**: منع التكرار المفرط  
✅ **Session Security**: جلسات آمنة ومشفرة  
✅ **SQL Injection Prevention**: استعلامات محمية  

لا حاجة لإعداد إضافي - كل شيء جاهز!

---

## 📊 الميزات المتقدمة

### لوحة التحليلات
- تعرض إحصائيات شاملة عن نشاطك
- رسوم بيانية تفاعلية للتقدم
- توزيع المواد والمهام
- النشاط الأسبوعي

### المزامنة Offline
- يعمل التطبيق بدون إنترنت
- البيانات محفوظة محليًا
- مزامنة تلقائية عند العودة للاتصال

### التذكيرات الذكية
- إشعارات المتصفح للمهام القادمة
- إمكانية تأجيل التذكير (Snooze)
- تذكيرات قبل الموعد بفترة قابلة للتخصيص

---

## 🐛 حل المشاكل الشائعة

### المشكلة: لا يصل OTP
**الحل:**
- تحقق من صحة `EMAIL_USER` و `EMAIL_PASS`
- تأكد من تفعيل App Password في Gmail
- افحص سجلات الخادم للأخطاء

### المشكلة: خطأ في Google OAuth
**الحل:**
- تأكد من صحة `VITE_GOOGLE_CLIENT_ID`
- تحقق من إضافة redirect URIs الصحيحة
- راجع صلاحيات OAuth consent screen

### المشكلة: RLS تمنع الوصول للبيانات
**الحل:**
- تأكد من تسجيل الدخول بنجاح
- افحص policies في لوحة Supabase
- تحقق من `auth.uid()` في الاستعلامات

### المشكلة: Realtime لا يعمل
**الحل:**
- تأكد من تفعيل Realtime في لوحة Supabase
- تحقق من إضافة الجداول لـ `supabase_realtime` publication
- أعد تشغيل الخادم

---

## 📚 الموارد الإضافية

- [Supabase Documentation](https://supabase.com/docs)
- [Google Calendar API Guide](https://developers.google.com/calendar)
- [Google Tasks API Guide](https://developers.google.com/tasks)
- [Nodemailer Documentation](https://nodemailer.com)

---

## 🎉 جاهز للاستخدام!

الآن تطبيقك جاهز بجميع الميزات المتقدمة. استمتع بتنظيم دراستك! 🚀

---

## 💬 الدعم

إذا واجهت أي مشاكل، تحقق من:
1. سجلات المتصفح (Console)
2. سجلات الخادم (Terminal)
3. لوحة Supabase (Logs)

---

**آخر تحديث**: نوفمبر 2025  
**الإصدار**: 3.0.0
