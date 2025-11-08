import { BookOpen, CheckSquare, FileText, ArrowRight, ChevronLeft, ChevronRight, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AddSubjectDialog } from "@/components/add-subject-dialog";
import { localStorageAPI } from "@/lib/storage";
import { useState, useEffect } from "react";
import useEmblaCarousel from "embla-carousel-react";

export default function HomePage() {
  const [stats, setStats] = useState({
    subjects: 0,
    pendingTasks: 0,
    files: 0,
  });

  const [emblaRef, emblaApi] = useEmblaCarousel({ 
    loop: true, 
    align: "center",
    direction: "rtl"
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

  const scrollPrev = () => emblaApi?.scrollPrev();
  const scrollNext = () => emblaApi?.scrollNext();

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

      <div className="max-w-2xl mx-auto">
        <div className="overflow-hidden rounded-2xl" ref={emblaRef}>
          <div className="flex">
            <div className="flex-[0_0_100%] min-w-0 px-4">
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 dark:from-blue-600 dark:to-blue-900 p-8 text-white shadow-xl">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12"></div>
                
                <div className="relative">
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm">
                      <BookOpen className="w-8 h-8" />
                    </div>
                    <Badge variant="secondary" className="bg-white/20 text-white border-0">
                      <TrendingUp className="w-3 h-3 ml-1" />
                      نشط
                    </Badge>
                  </div>
                  
                  <div>
                    <p className="text-sm opacity-90 mb-2">إجمالي المواد</p>
                    <p className="text-6xl font-bold mb-4" data-testid="stat-subjects">{stats.subjects}</p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="opacity-80">المواد الدراسية</span>
                        <span className="font-semibold">{stats.subjects}</span>
                      </div>
                      <Progress value={stats.subjects * 10} className="h-2 bg-white/20" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-[0_0_100%] min-w-0 px-4">
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-500 to-pink-600 dark:from-red-600 dark:to-pink-800 p-8 text-white shadow-xl">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12"></div>
                
                <div className="relative">
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm">
                      <CheckSquare className="w-8 h-8" />
                    </div>
                    <Badge variant="secondary" className="bg-white/20 text-white border-0">
                      <TrendingUp className="w-3 h-3 ml-1" />
                      عاجل
                    </Badge>
                  </div>
                  
                  <div>
                    <p className="text-sm opacity-90 mb-2">المهام المعلقة</p>
                    <p className="text-6xl font-bold mb-4" data-testid="stat-tasks">{stats.pendingTasks}</p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="opacity-80">يجب إنجازها</span>
                        <span className="font-semibold">{stats.pendingTasks}</span>
                      </div>
                      <Progress value={stats.pendingTasks * 15} className="h-2 bg-white/20" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-[0_0_100%] min-w-0 px-4">
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 dark:from-purple-600 dark:to-indigo-800 p-8 text-white shadow-xl">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12"></div>
                
                <div className="relative">
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm">
                      <FileText className="w-8 h-8" />
                    </div>
                    <Badge variant="secondary" className="bg-white/20 text-white border-0">
                      <TrendingUp className="w-3 h-3 ml-1" />
                      محفوظ
                    </Badge>
                  </div>
                  
                  <div>
                    <p className="text-sm opacity-90 mb-2">جميع الملفات</p>
                    <p className="text-6xl font-bold mb-4" data-testid="stat-files">{stats.files}</p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="opacity-80">الملفات والروابط</span>
                        <span className="font-semibold">{stats.files}</span>
                      </div>
                      <Progress value={stats.files * 20} className="h-2 bg-white/20" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 mt-6">
          <Button
            variant="outline"
            size="icon"
            onClick={scrollPrev}
            className="rounded-full"
            data-testid="button-prev"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
          <div className="flex gap-2">
            <div className="w-2 h-2 rounded-full bg-primary"></div>
            <div className="w-2 h-2 rounded-full bg-muted"></div>
            <div className="w-2 h-2 rounded-full bg-muted"></div>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={scrollNext}
            className="rounded-full"
            data-testid="button-next"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="hover-elevate overflow-hidden border-2">
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="p-4 rounded-full bg-primary/10">
                <BookOpen className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">إضافة مادة جديدة</h3>
                <p className="text-sm text-muted-foreground mb-4">ابدأ بإنشاء مواد دراسية</p>
              </div>
              <AddSubjectDialog onAdd={handleAddSubject} />
            </div>
          </CardContent>
        </Card>

        <Link href="/subjects">
          <Card className="hover-elevate overflow-hidden border-2 h-full active-elevate-2">
            <CardContent className="p-6 h-full">
              <div className="flex flex-col items-center text-center space-y-4 h-full justify-between">
                <div className="flex flex-col items-center space-y-4">
                  <div className="p-4 rounded-full bg-blue-500/10">
                    <BookOpen className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">المواد الدراسية</h3>
                    <p className="text-sm text-muted-foreground">تصفح جميع المواد</p>
                  </div>
                </div>
                <Button variant="ghost" className="w-full" data-testid="button-view-subjects">
                  عرض الكل
                  <ArrowRight className="w-4 h-4 mr-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/tasks">
          <Card className="hover-elevate overflow-hidden border-2 h-full active-elevate-2">
            <CardContent className="p-6 h-full">
              <div className="flex flex-col items-center text-center space-y-4 h-full justify-between">
                <div className="flex flex-col items-center space-y-4">
                  <div className="p-4 rounded-full bg-red-500/10">
                    <CheckSquare className="w-8 h-8 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">المهام</h3>
                    <p className="text-sm text-muted-foreground">تتبع مهامك اليومية</p>
                  </div>
                </div>
                <Button variant="ghost" className="w-full" data-testid="button-view-tasks">
                  عرض الكل
                  <ArrowRight className="w-4 h-4 mr-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
