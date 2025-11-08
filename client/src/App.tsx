import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import HomePage from "@/pages/home";
import SubjectsPage from "@/pages/subjects";
import SubjectDetailsPage from "@/pages/subject-details";
import TasksPage from "@/pages/tasks";
import FilesPage from "@/pages/files";
import SettingsPage from "@/pages/settings";
import LoginPage from "@/pages/login";
import SignupPage from "@/pages/signup";
import ForgotPasswordPage from "@/pages/forgot-password";
import ResetPasswordPage from "@/pages/reset-password";
import EmailConfirmationPage from "@/pages/email-confirmation";
import NotFound from "@/pages/not-found";

function ProtectedPages() {
  return (
    <SidebarProvider>
      <div className="flex h-screen w-full" dir="rtl">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b bg-background">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
          </header>
          <main className="flex-1 overflow-y-auto">
            <div className="container max-w-7xl mx-auto p-6 md:p-8">
              <Switch>
                <Route path="/" component={HomePage} />
                <Route path="/subjects" component={SubjectsPage} />
                <Route path="/subject/:id" component={SubjectDetailsPage} />
                <Route path="/tasks" component={TasksPage} />
                <Route path="/files" component={FilesPage} />
                <Route path="/settings" component={SettingsPage} />
                <Route component={NotFound} />
              </Switch>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function AuthRouter() {
  const { user, loading } = useAuth();
  const isConfirmationPage = window.location.pathname === '/email-confirmation' || window.location.hash.includes('type=');

  if (loading && !isConfirmationPage) {
    return (
      <div className="flex items-center justify-center h-screen">
        <span className="text-muted-foreground">جاري التحميل...</span>
      </div>
    );
  }

  if (!user || isConfirmationPage) {
    return (
      <Switch>
        <Route path="/login" component={LoginPage} />
        <Route path="/signup" component={SignupPage} />
        <Route path="/forgot-password" component={ForgotPasswordPage} />
        <Route path="/reset-password" component={ResetPasswordPage} />
        <Route path="/email-confirmation" component={EmailConfirmationPage} />
        <Route component={LoginPage} />
      </Switch>
    );
  }

  return <ProtectedPages />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <AuthRouter />
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
