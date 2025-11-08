export const getArabicErrorMessage = (error: string): string => {
  const errorMappings: Record<string, string> = {
    'Invalid login credentials': 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
    'User already registered': 'هذا البريد الإلكتروني مسجل بالفعل',
    'Email not confirmed': 'يرجى تأكيد بريدك الإلكتروني أولاً',
    'Invalid email': 'البريد الإلكتروني غير صحيح',
    'Password should be at least 6 characters': 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
    'Unable to validate email address: invalid format': 'صيغة البريد الإلكتروني غير صحيحة',
    'Signup requires a valid password': 'يرجى إدخال كلمة مرور صحيحة',
    'User not found': 'المستخدم غير موجود',
    'Email rate limit exceeded': 'تم تجاوز الحد المسموح لإرسال البريد. حاول مرة أخرى لاحقاً',
    'Invalid refresh token': 'انتهت الجلسة. يرجى تسجيل الدخول مرة أخرى',
    'Token has expired': 'انتهت صلاحية الرابط. يرجى طلب رابط جديد',
    'Email link is invalid or has expired': 'الرابط غير صالح أو منتهي الصلاحية',
    'New password should be different from the old password': 'كلمة المرور الجديدة يجب أن تكون مختلفة عن القديمة',
    'Signups not allowed for this instance': 'التسجيل غير متاح حالياً',
    'Invalid email or password': 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
    'User not authorized': 'غير مصرح لك بالدخول',
    'Database connection error': 'خطأ في الاتصال بقاعدة البيانات',
    'Network request failed': 'فشل الاتصال بالإنترنت. تحقق من اتصالك وحاول مرة أخرى',
    'PGRST116': 'لا يوجد صفوف',
    'JWT expired': 'انتهت الجلسة. يرجى تسجيل الدخول مرة أخرى',
    'User already exists': 'المستخدم موجود بالفعل',
    'Email already registered': 'البريد الإلكتروني مسجل بالفعل',
    'Password is too weak': 'كلمة المرور ضعيفة جداً',
    'Over request rate limit': 'تم تجاوز الحد المسموح من الطلبات. حاول مرة أخرى بعد قليل',
  };

  const lowerError = error.toLowerCase();
  for (const [key, value] of Object.entries(errorMappings)) {
    if (lowerError.includes(key.toLowerCase())) {
      return value;
    }
  }

  return error;
};

export const getAuthErrorMessage = (error: any): string => {
  if (!error) return 'حدث خطأ غير متوقع';
  
  const message = error.message || error.error_description || error.error || String(error);
  return getArabicErrorMessage(message);
};

export const getNetworkErrorMessage = (error: any): string => {
  if (!navigator.onLine) {
    return 'لا يوجد اتصال بالإنترنت. تحقق من اتصالك وحاول مرة أخرى';
  }
  
  if (error?.message?.includes('fetch') || error?.message?.includes('network')) {
    return 'فشل الاتصال بالخادم. حاول مرة أخرى';
  }
  
  return getAuthErrorMessage(error);
};
