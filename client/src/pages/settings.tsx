import { Download, Upload, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { localStorageAPI } from "@/lib/storage";
import { useRef } from "react";

export default function SettingsPage() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const data = localStorageAPI.exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `study-dashboard-backup-${new Date().toISOString().split("T")[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);

    toast({
      title: "تم التصدير بنجاح",
      description: "تم تصدير البيانات إلى ملف JSON",
    });
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        localStorageAPI.importData(data);
        toast({
          title: "تم الاستيراد بنجاح",
          description: "تم استيراد البيانات من الملف",
        });
        window.location.reload();
      } catch (error) {
        toast({
          title: "خطأ",
          description: "الملف غير صالح",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    localStorageAPI.clearAll();
    toast({
      title: "تم إعادة الضبط",
      description: "تم حذف جميع البيانات",
    });
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold" data-testid="text-page-title">الإعدادات</h1>

      <div className="grid gap-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>تصدير البيانات</CardTitle>
            <CardDescription>
              احفظ نسخة احتياطية من جميع بياناتك بصيغة JSON
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleExport} data-testid="button-export">
              <Download className="w-4 h-4 ml-2" />
              تصدير البيانات
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>استيراد البيانات</CardTitle>
            <CardDescription>
              استعد بياناتك من ملف نسخة احتياطية سابق
            </CardDescription>
          </CardHeader>
          <CardContent>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              data-testid="button-import"
            >
              <Upload className="w-4 h-4 ml-2" />
              اختر ملفاً للاستيراد
            </Button>
          </CardContent>
        </Card>

        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">إعادة ضبط البيانات</CardTitle>
            <CardDescription>
              احذف جميع البيانات المحفوظة (لا يمكن التراجع)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" data-testid="button-reset">
                  <Trash2 className="w-4 h-4 ml-2" />
                  إعادة ضبط جميع البيانات
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent dir="rtl">
                <AlertDialogHeader>
                  <AlertDialogTitle>هل أنت متأكد تماماً؟</AlertDialogTitle>
                  <AlertDialogDescription>
                    سيتم حذف جميع المواد والملاحظات والملفات والمهام بشكل دائم ولا يمكن التراجع عن هذا الإجراء
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel data-testid="button-cancel-reset">إلغاء</AlertDialogCancel>
                  <AlertDialogAction onClick={handleReset} data-testid="button-confirm-reset">
                    حذف جميع البيانات
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
