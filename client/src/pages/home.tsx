import { BookOpen, CheckSquare, FileText, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AddSubjectDialog } from "@/components/add-subject-dialog";
import { localStorageAPI } from "@/lib/storage";
import { useState, useEffect } from "react";

export default function HomePage() {
  const [stats, setStats] = useState({
    subjects: 0,
    pendingTasks: 0,
    files: 0,
  });

  useEffect(() => {
    const subjects = localStorageAPI.subjects.getAll();
    const tasks = localStorageAPI.tasks.getAll();
    const files = localStorageAPI.files.getAll();

    setStats({
      subjects: subjects.length,
      pendingTasks: tasks.filter((t) => !t.completed).length,
      files: files.length,
    });
  }, []);

  const handleAddSubject = (subject: any) => {
    localStorageAPI.subjects.create(subject);
    setStats((prev) => ({ ...prev, subjects: prev.subjects + 1 }));
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-welcome">
          مرحباً بك في لوحة التنظيم الدراسية
        </h1>
        <p className="text-muted-foreground mt-2">
          نظم مواد الدراسة والملاحظات والمهام في مكان واحد
        </p>
      </div>

      <Card className="max-w-4xl mx-auto">
        <CardContent className="p-6">
          <div className="overflow-x-auto pb-2">
            <div className="flex gap-6 min-w-min">
              <Card className="hover-elevate flex-shrink-0">
                <CardContent className="flex flex-col items-center justify-center p-8 w-[200px] h-[200px]">
                  <div className="p-4 rounded-lg bg-primary/10 mb-4">
                    <BookOpen className="w-8 h-8 text-primary" />
                  </div>
                  <p className="text-5xl font-bold mb-2" data-testid="stat-subjects">{stats.subjects}</p>
                  <p className="text-base text-muted-foreground">المواد الدراسية</p>
                </CardContent>
              </Card>

              <Card className="hover-elevate flex-shrink-0">
                <CardContent className="flex flex-col items-center justify-center p-8 w-[200px] h-[200px]">
                  <div className="p-4 rounded-lg bg-destructive/10 mb-4">
                    <CheckSquare className="w-8 h-8 text-destructive" />
                  </div>
                  <p className="text-5xl font-bold mb-2" data-testid="stat-tasks">{stats.pendingTasks}</p>
                  <p className="text-base text-muted-foreground">المهام المعلقة</p>
                </CardContent>
              </Card>

              <Card className="hover-elevate flex-shrink-0">
                <CardContent className="flex flex-col items-center justify-center p-8 w-[200px] h-[200px]">
                  <div className="p-4 rounded-lg bg-accent mb-4">
                    <FileText className="w-8 h-8 text-accent-foreground" />
                  </div>
                  <p className="text-5xl font-bold mb-2" data-testid="stat-files">{stats.files}</p>
                  <p className="text-base text-muted-foreground">الملفات</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">ابدأ الآن</h2>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <AddSubjectDialog onAdd={handleAddSubject} />
          <Link href="/subjects">
            <Button variant="outline" data-testid="button-view-subjects">
              عرض جميع المواد
              <ArrowRight className="w-4 h-4 mr-2" />
            </Button>
          </Link>
          <Link href="/tasks">
            <Button variant="outline" data-testid="button-view-tasks">
              عرض جميع المهام
              <ArrowRight className="w-4 h-4 mr-2" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
