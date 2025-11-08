import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation } from "wouter";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, Loader2, Mail, Shield } from "lucide-react";
import { SiGoogle } from "react-icons/si";
import { OTPInput } from "@/components/OTPInput";

const loginSchema = z.object({
  email: z.string().email("البريد الإلكتروني غير صحيح"),
  password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
});

const otpEmailSchema = z.object({
  email: z.string().email("البريد الإلكتروني غير صحيح"),
});

type LoginForm = z.infer<typeof loginSchema>;
type OTPEmailForm = z.infer<typeof otpEmailSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingOTP, setIsLoadingOTP] = useState(false);
  const [isVerifyingOTP, setIsVerifyingOTP] = useState(false);
  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");
  const [otpError, setOtpError] = useState(false);
  const { toast } = useToast();

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const otpEmailForm = useForm<OTPEmailForm>({
    resolver: zodResolver(otpEmailSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) {
        toast({
          title: "خطأ في تسجيل الدخول",
          description: error.message === "Invalid login credentials" 
            ? "البريد الإلكتروني أو كلمة المرور غير صحيحة" 
            : error.message,
          variant: "destructive",
        });
        return;
      }

      if (authData.user) {
        toast({
          title: "تم تسجيل الدخول بنجاح",
          description: "مرحباً بك مرة أخرى!",
        });
        setLocation("/");
      }
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: "حدث خطأ غير متوقع. حاول مرة أخرى.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onOTPEmailSubmit = async (data: OTPEmailForm) => {
    setIsLoadingOTP(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: data.email,
        options: {
          shouldCreateUser: false,
        },
      });

      if (error) {
        toast({
          title: "خطأ في إرسال الرمز",
          description: error.message === "User not found" 
            ? "لا يوجد حساب بهذا البريد الإلكتروني" 
            : error.message,
          variant: "destructive",
        });
        return;
      }

      setOtpEmail(data.email);
      setOtpSent(true);
      toast({
        title: "تم إرسال رمز التحقق",
        description: "تحقق من بريدك الإلكتروني وأدخل الرمز المكون من 6 أرقام.",
      });
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: "حدث خطأ غير متوقع. حاول مرة أخرى.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingOTP(false);
    }
  };

  const handleOTPVerify = async (otp: string) => {
    setIsVerifyingOTP(true);
    setOtpError(false);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: otpEmail,
        token: otp,
        type: 'email',
      });

      if (error) {
        setOtpError(true);
        toast({
          title: "رمز غير صحيح",
          description: error.message === "Token has expired or is invalid" 
            ? "الرمز منتهي الصلاحية أو غير صحيح. حاول مرة أخرى." 
            : error.message,
          variant: "destructive",
        });
        return;
      }

      if (data.session) {
        toast({
          title: "تم تسجيل الدخول بنجاح",
          description: "مرحباً بك!",
        });
        setLocation("/");
      }
    } catch (error: any) {
      setOtpError(true);
      toast({
        title: "خطأ",
        description: "حدث خطأ غير متوقع. حاول مرة أخرى.",
        variant: "destructive",
      });
    } finally {
      setIsVerifyingOTP(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoadingGoogle(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`,
        },
      });

      if (error) {
        toast({
          title: "خطأ في تسجيل الدخول",
          description: error.message === "Popup window closed" 
            ? "تم إغلاق نافذة تسجيل الدخول. حاول مرة أخرى."
            : error.message,
          variant: "destructive",
        });
        setIsLoadingGoogle(false);
        return;
      }

    } catch (error: any) {
      toast({
        title: "خطأ",
        description: "حدث خطأ غير متوقع. حاول مرة أخرى.",
        variant: "destructive",
      });
      setIsLoadingGoogle(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-accent/5 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <BookOpen className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-2">منظم الدراسة</h1>
          <p className="text-muted-foreground">قم بتسجيل الدخول لمتابعة دراستك</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">تسجيل الدخول</CardTitle>
            <CardDescription>اختر طريقة تسجيل الدخول المفضلة لديك</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={handleGoogleSignIn}
                disabled={isLoadingGoogle}
                data-testid="button-google-signin"
              >
                {isLoadingGoogle ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <SiGoogle className="h-4 w-4" />
                )}
                تسجيل الدخول باستخدام Google
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <Separator />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">أو</span>
                </div>
              </div>

              <Tabs defaultValue="password" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="password" data-testid="tab-password">كلمة المرور</TabsTrigger>
                  <TabsTrigger value="otp" data-testid="tab-otp">رمز التحقق</TabsTrigger>
                </TabsList>

                <TabsContent value="password" className="space-y-4">
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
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
                      <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>كلمة المرور</FormLabel>
                            <FormControl>
                              <Input
                                type="password"
                                placeholder="••••••••"
                                data-testid="input-password"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="text-left">
                        <Link href="/forgot-password">
                          <span className="text-sm text-primary hover:underline cursor-pointer" data-testid="link-forgot-password">
                            نسيت كلمة المرور؟
                          </span>
                        </Link>
                      </div>
                      <Button type="submit" className="w-full" disabled={isLoading} data-testid="button-login">
                        {isLoading ? (
                          <>
                            <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                            جاري تسجيل الدخول...
                          </>
                        ) : (
                          "تسجيل الدخول"
                        )}
                      </Button>
                    </form>
                  </Form>
                </TabsContent>

                <TabsContent value="otp" className="space-y-4">
                  {!otpSent ? (
                    <Form {...otpEmailForm}>
                      <form onSubmit={otpEmailForm.handleSubmit(onOTPEmailSubmit)} className="space-y-4">
                        <FormField
                          control={otpEmailForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>البريد الإلكتروني</FormLabel>
                              <FormControl>
                                <Input
                                  type="email"
                                  placeholder="example@email.com"
                                  data-testid="input-otp-email"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <p className="text-sm text-muted-foreground">
                          سنرسل لك رمزاً مكوناً من 6 أرقام للتحقق من هويتك
                        </p>
                        <Button type="submit" className="w-full gap-2" disabled={isLoadingOTP} data-testid="button-send-otp">
                          {isLoadingOTP ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              جاري الإرسال...
                            </>
                          ) : (
                            <>
                              <Shield className="h-4 w-4" />
                              إرسال رمز التحقق
                            </>
                          )}
                        </Button>
                      </form>
                    </Form>
                  ) : (
                    <div className="text-center py-6 space-y-6">
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-2">
                        <Shield className="w-8 h-8 text-primary" />
                      </div>
                      <div className="space-y-2">
                        <p className="font-medium text-lg">أدخل رمز التحقق</p>
                        <p className="text-sm text-muted-foreground">
                          تم إرسال رمز مكون من 6 أرقام إلى<br />
                          <span className="font-medium text-foreground">{otpEmail}</span>
                        </p>
                      </div>
                      <div className="py-4">
                        <OTPInput
                          length={6}
                          onComplete={handleOTPVerify}
                          disabled={isVerifyingOTP}
                          error={otpError}
                        />
                      </div>
                      {isVerifyingOTP && (
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>جاري التحقق من الرمز...</span>
                        </div>
                      )}
                      <div className="flex flex-col gap-2">
                        <Button
                          variant="outline"
                          onClick={() => {
                            setOtpSent(false);
                            setOtpError(false);
                          }}
                          data-testid="button-change-email"
                        >
                          تغيير البريد الإلكتروني
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => onOTPEmailSubmit({ email: otpEmail })}
                          disabled={isLoadingOTP}
                          data-testid="button-resend-otp"
                        >
                          إعادة إرسال الرمز
                        </Button>
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <div className="text-sm text-center text-muted-foreground">
              ليس لديك حساب؟{" "}
              <Link href="/signup">
                <span className="text-primary hover:underline cursor-pointer" data-testid="link-signup">
                  إنشاء حساب جديد
                </span>
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
