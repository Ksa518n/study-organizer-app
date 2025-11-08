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

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="p-3 rounded-lg bg-primary/10">
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <p className="text-4xl font-bold" data-testid="stat-subjects">{stats.subjects}</p>
              <p className="text-sm text-muted-foreground mt-1">المواد الدراسية</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="p-3 rounded-lg bg-destructive/10">
                <CheckSquare className="w-6 h-6 text-destructive" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <p className="text-4xl font-bold" data-testid="stat-tasks">{stats.pendingTasks}</p>
              <p className="text-sm text-muted-foreground mt-1">المهام المعلقة</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="p-3 rounded-lg bg-accent">
                <FileText className="w-6 h-6 text-accent-foreground" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <p className="text-4xl font-bold" data-testid="stat-files">{stats.files}</p>
              <p className="text-sm text-muted-foreground mt-1">الملفات</p>
            </div>
          </CardContent>
        </Card>
      </div>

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
