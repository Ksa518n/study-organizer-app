import { useState, useEffect } from "react";
import { TaskItem } from "@/components/task-item";
import { localStorageAPI } from "@/lib/storage";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { Task, Subject } from "@shared/schema";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("date");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setTasks(localStorageAPI.tasks.getAll());
    setSubjects(localStorageAPI.subjects.getAll());
  };

  const handleToggleTask = (id: string, completed: boolean) => {
    localStorageAPI.tasks.update(id, { completed });
    loadData();
  };

  const handleDeleteTask = (id: string) => {
    localStorageAPI.tasks.delete(id);
    loadData();
  };

  const filteredTasks = tasks
    .filter((task) => {
      if (subjectFilter !== "all" && task.subjectId !== subjectFilter) return false;
      if (statusFilter === "pending" && task.completed) return false;
      if (statusFilter === "completed" && !task.completed) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "date") {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      return 0;
    });

  const overdueTasks = filteredTasks.filter(
    (t) => !t.completed && new Date(t.dueDate) < new Date() && new Date(t.dueDate).toDateString() !== new Date().toDateString()
  );
  const otherTasks = filteredTasks.filter((t) => !overdueTasks.includes(t));

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold" data-testid="text-page-title">جميع المهام</h1>

      <div className="flex flex-wrap gap-4">
        <div className="flex-1 min-w-[200px]">
          <Label htmlFor="subject-filter" className="text-sm mb-2 block">
            المادة
          </Label>
          <Select value={subjectFilter} onValueChange={setSubjectFilter}>
            <SelectTrigger id="subject-filter" data-testid="select-subject">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع المواد</SelectItem>
              {subjects.map((subject) => (
                <SelectItem key={subject.id} value={subject.id}>
                  {subject.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1 min-w-[200px]">
          <Label htmlFor="status-filter" className="text-sm mb-2 block">
            الحالة
          </Label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger id="status-filter" data-testid="select-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">الكل</SelectItem>
              <SelectItem value="pending">معلقة</SelectItem>
              <SelectItem value="completed">مكتملة</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1 min-w-[200px]">
          <Label htmlFor="sort-by" className="text-sm mb-2 block">
            الترتيب حسب
          </Label>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger id="sort-by" data-testid="select-sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date">التاريخ</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <p className="text-center text-muted-foreground py-8" data-testid="text-no-tasks">
          لا توجد مهام
        </p>
      ) : (
        <div className="space-y-6">
          {overdueTasks.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-destructive">متأخرة</h2>
              {overdueTasks.map((task) => {
                const subject = subjects.find((s) => s.id === task.subjectId);
                return (
                  <TaskItem
                    key={task.id}
                    task={task}
                    subject={subject}
                    onToggle={handleToggleTask}
                    onDelete={handleDeleteTask}
                  />
                );
              })}
            </div>
          )}

          <div className="space-y-3">
            {otherTasks.map((task) => {
              const subject = subjects.find((s) => s.id === task.subjectId);
              return (
                <TaskItem
                  key={task.id}
                  task={task}
                  subject={subject}
                  onToggle={handleToggleTask}
                  onDelete={handleDeleteTask}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
