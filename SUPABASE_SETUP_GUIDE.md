# 📚 دليل إعداد Supabase لمنظم الدراسة

## 📋 المحتويات
1. [إنشاء مشروع Supabase](#1-إنشاء-مشروع-supabase)
2. [تنفيذ قاعدة البيانات](#2-تنفيذ-قاعدة-البيانات)
3. [إعداد المصادقة](#3-إعداد-المصادقة)
4. [إعداد التخزين](#4-إعداد-التخزين)
5. [ربط التطبيق](#5-ربط-التطبيق)
6. [ميزات متقدمة](#6-ميزات-متقدمة)

---

## 1. إنشاء مشروع Supabase

### الخطوات:
1. اذهب إلى [supabase.com](https://supabase.com)
2. قم بإنشاء حساب أو تسجيل الدخول
3. انقر على "New Project"
4. اختر اسم المشروع وكلمة مرور قوية
5. اختر المنطقة الأقرب لك
6. انقر على "Create new project"
7. انتظر حتى يتم إنشاء المشروع (قد يستغرق بضع دقائق)

---

## 2. تنفيذ قاعدة البيانات

### الخطوات:
1. في لوحة تحكم Supabase، انقر على **"SQL Editor"** من القائمة الجانبية
2. انقر على **"New Query"**
3. افتح ملف `supabase_database_schema.sql` من المشروع
4. انسخ المحتوى بالكامل
5. الصقه في محرر SQL
6. انقر على **"Run"** لتنفيذ الاستعلام
7. ✅ يجب أن تظهر رسالة "Success. No rows returned"

### ما تم إنشاؤه:
- ✅ 7 جداول رئيسية (user_profiles, user_stats, achievements, subjects, notes, files, tasks)
- ✅ Row Level Security (RLS) على جميع الجداول
- ✅ Indexes لتحسين الأداء
- ✅ Triggers لتحديث البيانات تلقائياً
- ✅ Function لإنشاء ملف تعريف تلقائي عند التسجيل

---

## 3. إعداد المصادقة

### A. إعدادات البريد الإلكتروني

1. في لوحة تحكم Supabase، اذهب إلى **"Authentication"** > **"Email Templates"**
2. قم بتخصيص قوالب البريد الإلكتروني حسب حاجتك:
   - **Confirm signup**: رسالة تأكيد التسجيل
   - **Magic Link**: رابط تسجيل الدخول السحري
   - **Change Email Address**: تأكيد تغيير البريد الإلكتروني
   - **Reset Password**: إعادة تعيين كلمة المرور

### B. إعدادات عناوين URL

1. اذهب إلى **"Authentication"** > **"URL Configuration"**
2. أضف عناوين URL المسموح بها:
   ```
   http://localhost:5000
   https://yourdomain.replit.app
   ```
3. أضف Redirect URLs:
   ```
   http://localhost:5000/reset-password
   https://yourdomain.replit.app/reset-password
   ```

### C. تفعيل OAuth Providers (اختياري)

#### Google OAuth:
1. اذهب إلى **"Authentication"** > **"Providers"**
2. فعّل **"Google"**
3. اذهب إلى [Google Cloud Console](https://console.cloud.google.com)
4. أنشئ مشروع جديد
5. فعّل Google+ API
6. أنشئ OAuth 2.0 Client ID
7. أضف Authorized redirect URIs:
   ```
   https://[YOUR_SUPABASE_PROJECT_ID].supabase.co/auth/v1/callback
   ```
8. انسخ Client ID و Client Secret
9. الصقهما في إعدادات Google Provider في Supabase

---

## 4. إعداد التخزين

### إنشاء Bucket لصور الملفات الشخصية:

1. اذهب إلى **"Storage"** في القائمة الجانبية
2. انقر على **"New bucket"**
3. الاسم: `avatars`
4. حدد **"Public bucket"** ✅
5. انقر على **"Create bucket"**

### إعداد Storage Policies:

1. انقر على bucket `avatars`
2. اذهب إلى **"Policies"**
3. أضف Policy جديدة:

```sql
-- السماح للمستخدمين برؤية جميع الصور
CREATE POLICY "Public Avatar Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

-- السماح للمستخدمين برفع صورهم الشخصية
CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- السماح للمستخدمين بتحديث صورهم الشخصية
CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- السماح للمستخدمين بحذف صورهم الشخصية
CREATE POLICY "Users can delete their own avatar"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

---

## 5. ربط التطبيق

### A. الحصول على مفاتيح API

1. اذهب إلى **"Project Settings"** (أيقونة الترس)
2. اذهب إلى **"API"**
3. انسخ:
   - **Project URL** (تبدأ بـ `https://...supabase.co`)
   - **anon public** key (مفتاح طويل)

### B. إضافة المتغيرات البيئية في Replit

1. في Replit، انقر على **"Secrets"** (أيقونة القفل)
2. أضف المتغيرات التالية:

```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

⚠️ **مهم**: استبدل القيم أعلاه بقيمك الفعلية من Supabase

### C. إعادة تشغيل التطبيق

1. احفظ جميع التغييرات
2. أعد تشغيل التطبيق
3. ✅ يجب أن يعمل التطبيق الآن مع Supabase!

---

## 6. ميزات متقدمة

### A. تفعيل Multi-Factor Authentication (MFA)

1. اذهب إلى **"Authentication"** > **"Providers"**
2. فعّل **"Phone"** لتفعيل SMS MFA
3. أو استخدم **TOTP** (Time-based One-Time Password)

### B. إعداد Webhooks

1. اذهب إلى **"Database"** > **"Webhooks"**
2. أنشئ webhook جديد
3. اختر الجدول والأحداث (INSERT, UPDATE, DELETE)
4. أضف URL الخاص بك

### C. Real-time Subscriptions

قاعدة البيانات جاهزة لـ Real-time! يمكنك استخدام:

```javascript
// مثال: الاستماع للتغييرات في المهام
supabase
  .channel('tasks-channel')
  .on('postgres_changes', 
    { event: '*', schema: 'public', table: 'tasks' },
    (payload) => {
      console.log('Change received!', payload)
    }
  )
  .subscribe()
```

### D. Edge Functions (اختياري)

لإضافة logic معقد على الخادم:

1. قم بتثبيت Supabase CLI
2. أنشئ Edge Function:
   ```bash
   supabase functions new my-function
   ```
3. نشر Function:
   ```bash
   supabase functions deploy my-function
   ```

---

## 🎉 تم الإعداد بنجاح!

الآن تطبيقك جاهز للاستخدام مع:
- ✅ قاعدة بيانات آمنة مع RLS
- ✅ نظام مصادقة كامل
- ✅ تخزين الملفات
- ✅ Real-time capabilities
- ✅ إنشاء ملفات تعريف تلقائية

---

## 📝 ملاحظات مهمة

1. **الأمان**: 
   - لا تشارك مفتاح `service_role` أبداً
   - استخدم `anon` key فقط في Frontend
   - RLS مفعل على جميع الجداول

2. **الحدود المجانية**:
   - 500 MB Database
   - 1 GB File Storage
   - 2 GB Bandwidth
   - 50,000 Monthly Active Users

3. **النسخ الاحتياطي**:
   - النسخة المجانية: يومي لآخر 7 أيام
   - النسخة المدفوعة: نسخ احتياطي point-in-time

---

## 🆘 المساعدة والدعم

- [Supabase Docs](https://supabase.com/docs)
- [Supabase Discord](https://discord.supabase.com)
- [GitHub Discussions](https://github.com/supabase/supabase/discussions)

---

**آخر تحديث**: 2025
**الإصدار**: 1.0
