import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { User, Lock, LogOut, Loader2, Mail, CheckCircle, XCircle, RefreshCw, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/lib/supabaseClient";
import { useLocation } from "wouter";

const profileSchema = z.object({
  fullName: z.string().min(2, "الاسم يجب أن يكون حرفين على الأقل"),
  email: z.string().email("البريد الإلكتروني غير صحيح"),
});

const passwordSchema = z.object({
  newPassword: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "كلمتا المرور غير متطابقتين",
  path: ["confirmPassword"],
});

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
  const { toast } = useToast();
  const { user, signOut } = useAuth();
  const [, setLocation] = useLocation();
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isResendingEmail, setIsResendingEmail] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);

  useEffect(() => {
    if (user) {
      setEmailVerified(user.email_confirmed_at !== null);
    }
  }, [user]);

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.user_metadata?.full_name || "",
      email: user?.email || "",
    },
  });

  const passwordForm = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onUpdateProfile = async (data: ProfileForm) => {
    setIsUpdatingProfile(true);
    try {
      const { error } = await supabase.auth.updateUser({
        email: data.email,
        data: {
          full_name: data.fullName,
        },
      });

      if (error) {
        toast({
          title: "خطأ في التحديث",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "تم التحديث بنجاح",
        description: "تم تحديث معلومات الملف الشخصي. إذا قمت بتغيير البريد الإلكتروني، يرجى التحقق من البريد الجديد.",
      });
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: "حدث خطأ غير متوقع. حاول مرة أخرى.",
        variant: "destructive",
      });
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const onUpdatePassword = async (data: PasswordForm) => {
    setIsUpdatingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: data.newPassword,
      });

      if (error) {
        toast({
          title: "خطأ في تغيير كلمة المرور",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "تم تغيير كلمة المرور بنجاح",
        description: "تم تحديث كلمة المرور الخاصة بك.",
      });
      passwordForm.reset();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: "حدث خطأ غير متوقع. حاول مرة أخرى.",
        variant: "destructive",
      });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    toast({
      title: "تم تسجيل الخروج",
      description: "تم تسجيل الخروج بنجاح.",
    });
    setLocation("/login");
  };

  const handleResendVerificationEmail = async () => {
    if (!user?.email) return;
    
    setIsResendingEmail(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: user.email,
      });

      if (error) {
        toast({
          title: "خطأ في إرسال البريد",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "تم إرسال البريد بنجاح",
        description: "تحقق من صندوق الوارد الخاص بك.",
      });
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: "حدث خطأ غير متوقع. حاول مرة أخرى.",
        variant: "destructive",
      });
    } finally {
      setIsResendingEmail(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold" data-testid="text-page-title">الإعدادات</h1>
        <Button variant="outline" onClick={handleSignOut} data-testid="button-logout">
          <LogOut className="w-4 h-4 ml-2" />
          تسجيل الخروج
        </Button>
      </div>

      <div className="grid gap-6 max-w-2xl">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                <CardTitle>حالة الحساب</CardTitle>
              </div>
            </div>
            <CardDescription>
              معلومات عن حالة التحقق من حسابك
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-md border">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">البريد الإلكتروني</p>
                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                </div>
              </div>
              {emailVerified ? (
                <Badge variant="default" className="gap-1" data-testid="badge-email-verified">
                  <CheckCircle className="w-3 h-3" />
                  تم التحقق
                </Badge>
              ) : (
                <Badge variant="destructive" className="gap-1" data-testid="badge-email-not-verified">
                  <XCircle className="w-3 h-3" />
                  غير مفعّل
                </Badge>
              )}
            </div>

            {!emailVerified && (
              <Alert>
                <Mail className="h-4 w-4" />
                <AlertDescription className="flex items-center justify-between gap-4">
                  <span>يرجى تفعيل بريدك الإلكتروني لاستخدام جميع الميزات</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleResendVerificationEmail}
                    disabled={isResendingEmail}
                    data-testid="button-resend-verification"
                  >
                    {isResendingEmail ? (
                      <>
                        <Loader2 className="ml-2 h-3 w-3 animate-spin" />
                        جاري الإرسال...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="ml-2 h-3 w-3" />
                        إعادة إرسال
                      </>
                    )}
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">تاريخ الانضمام</p>
                <p className="text-sm" data-testid="text-created-at">
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString('ar-SA') : '-'}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">آخر تسجيل دخول</p>
                <p className="text-sm" data-testid="text-last-sign-in">
                  {user?.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleDateString('ar-SA') : '-'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              <CardTitle>معلومات الحساب</CardTitle>
            </div>
            <CardDescription>
              قم بتحديث الاسم والبريد الإلكتروني الخاص بك
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...profileForm}>
              <form onSubmit={profileForm.handleSubmit(onUpdateProfile)} className="space-y-4">
                <FormField
                  control={profileForm.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الاسم الكامل</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="أحمد محمد"
                          data-testid="input-fullname"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={profileForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>البريد الإلكتروني</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="example@email.com"
                          data-testid="input-email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isUpdatingProfile} data-testid="button-update-profile">
                  {isUpdatingProfile ? (
                    <>
                      <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                      جاري التحديث...
                    </>
                  ) : (
                    "حفظ التغييرات"
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" />
              <CardTitle>تغيير كلمة المرور</CardTitle>
            </div>
            <CardDescription>
              قم بتحديث كلمة المرور الخاصة بك
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...passwordForm}>
              <form onSubmit={passwordForm.handleSubmit(onUpdatePassword)} className="space-y-4">
                <FormField
                  control={passwordForm.control}
                  name="newPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>كلمة المرور الجديدة</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••••"
                          data-testid="input-new-password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={passwordForm.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>تأكيد كلمة المرور الجديدة</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••••"
                          data-testid="input-confirm-new-password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <p className="text-sm text-muted-foreground">
                  ملاحظة: سيتم إرسال رابط تأكيد إلى بريدك الإلكتروني لتأكيد التغيير
                </p>
                <Button type="submit" disabled={isUpdatingPassword} data-testid="button-update-password">
                  {isUpdatingPassword ? (
                    <>
                      <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                      جاري التحديث...
                    </>
                  ) : (
                    "تحديث كلمة المرور"
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
