import { BookOpen, CheckSquare, FileText, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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

      <Card className="max-w-lg mx-auto relative">
        <CardContent className="p-8">
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex">
              <div className="flex-[0_0_100%] min-w-0">
                <Card className="hover-elevate mx-4">
                  <CardContent className="flex flex-col items-center justify-center p-8 h-[250px]">
                    <div className="p-4 rounded-lg bg-primary/10 mb-4">
                      <BookOpen className="w-10 h-10 text-primary" />
                    </div>
                    <p className="text-6xl font-bold mb-3" data-testid="stat-subjects">{stats.subjects}</p>
                    <p className="text-lg text-muted-foreground">المواد الدراسية</p>
                  </CardContent>
                </Card>
              </div>

              <div className="flex-[0_0_100%] min-w-0">
                <Card className="hover-elevate mx-4">
                  <CardContent className="flex flex-col items-center justify-center p-8 h-[250px]">
                    <div className="p-4 rounded-lg bg-destructive/10 mb-4">
                      <CheckSquare className="w-10 h-10 text-destructive" />
                    </div>
                    <p className="text-6xl font-bold mb-3" data-testid="stat-tasks">{stats.pendingTasks}</p>
                    <p className="text-lg text-muted-foreground">المهام المعلقة</p>
                  </CardContent>
                </Card>
              </div>

              <div className="flex-[0_0_100%] min-w-0">
                <Card className="hover-elevate mx-4">
                  <CardContent className="flex flex-col items-center justify-center p-8 h-[250px]">
                    <div className="p-4 rounded-lg bg-accent mb-4">
                      <FileText className="w-10 h-10 text-accent-foreground" />
                    </div>
                    <p className="text-6xl font-bold mb-3" data-testid="stat-files">{stats.files}</p>
                    <p className="text-lg text-muted-foreground">الملفات</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 mt-6">
            <Button
              variant="outline"
              size="icon"
              onClick={scrollPrev}
              data-testid="button-prev"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={scrollNext}
              data-testid="button-next"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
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
