import { useEffect, useState } from "react";
import { useLocation, Link } from "wouter";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, CheckCircle, XCircle, Loader2, Mail } from "lucide-react";

export default function EmailConfirmation() {
  const [, setLocation] = useLocation();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleEmailConfirmation = async () => {
      try {
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const type = hashParams.get('type');
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        const errorDescription = hashParams.get('error_description');

        if (errorDescription) {
          setStatus('error');
          setMessage(errorDescription === 'Email link is invalid or has expired' 
            ? 'الرابط غير صالح أو منتهي الصلاحية' 
            : errorDescription);
          return;
        }

        if (!type || !accessToken || !refreshToken) {
          setStatus('error');
          setMessage('رابط غير صالح أو منتهي الصلاحية');
          return;
        }

        const { error: sessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });

        if (sessionError) {
          setStatus('error');
          setMessage('فشل التحقق. قد يكون الرابط منتهي الصلاحية.');
          return;
        }

        window.location.hash = '';

        if (type === 'recovery') {
          setStatus('success');
          setMessage('تم التحقق بنجاح! يمكنك الآن إعادة تعيين كلمة المرور.');
          setTimeout(() => {
            setLocation('/reset-password');
          }, 2000);
          return;
        }

        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
          setStatus('error');
          setMessage('فشل التحقق من البريد الإلكتروني.');
          return;
        }

        setStatus('success');
        if (type === 'signup') {
          setMessage('تم تأكيد بريدك الإلكتروني بنجاح! يمكنك الآن استخدام جميع الميزات.');
        } else if (type === 'email_change') {
          setMessage('تم تحديث بريدك الإلكتروني بنجاح!');
        } else if (type === 'magiclink') {
          setMessage('تم تسجيل الدخول بنجاح!');
        } else {
          setMessage('تم التحقق بنجاح!');
        }

        setTimeout(() => {
          setLocation('/');
        }, 3000);
      } catch (error: any) {
        setStatus('error');
        setMessage('حدث خطأ غير متوقع. حاول مرة أخرى.');
      }
    };

    handleEmailConfirmation();
  }, [setLocation]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-accent/5 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <BookOpen className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-2">منظم الدراسة</h1>
          <p className="text-muted-foreground">تأكيد البريد الإلكتروني</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-center mb-4">
              {status === 'loading' && (
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-500/10">
                  <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                </div>
              )}
              {status === 'success' && (
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/10">
                  <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
              )}
              {status === 'error' && (
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10">
                  <XCircle className="w-8 h-8 text-red-500" />
                </div>
              )}
            </div>
            <CardTitle className="text-2xl text-center">
              {status === 'loading' && 'جاري التحقق...'}
              {status === 'success' && 'تم التأكيد بنجاح!'}
              {status === 'error' && 'فشل التأكيد'}
            </CardTitle>
            <CardDescription className="text-center">
              {message || 'يرجى الانتظار...'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {status === 'loading' && (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground">
                  جاري التحقق من بريدك الإلكتروني...
                </p>
              </div>
            )}
            {status === 'success' && (
              <div className="text-center py-4 space-y-2">
                <p className="text-sm text-muted-foreground">
                  سيتم توجيهك إلى الصفحة الرئيسية تلقائياً...
                </p>
              </div>
            )}
            {status === 'error' && (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground mb-4">
                  إذا كنت بحاجة إلى رابط جديد، يمكنك طلبه من صفحة الإعدادات.
                </p>
                <Link href="/login">
                  <Button className="w-full" data-testid="button-back-to-login">
                    <Mail className="w-4 h-4 ml-2" />
                    العودة لتسجيل الدخول
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
          {status === 'success' && (
            <CardFooter>
              <Link href="/" className="w-full">
                <Button className="w-full" data-testid="button-go-home">
                  الذهاب إلى الصفحة الرئيسية
                </Button>
              </Link>
            </CardFooter>
          )}
        </Card>
      </div>
    </div>
  );
}
