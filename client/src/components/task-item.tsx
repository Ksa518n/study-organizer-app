import { Trash2, Calendar } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Task, Subject } from "@shared/schema";
import { format, isPast, isToday, isTomorrow } from "date-fns";
import { ar } from "date-fns/locale";

interface TaskItemProps {
  task: Task;
  subject?: Subject;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
}

export function TaskItem({ task, subject, onToggle, onDelete }: TaskItemProps) {
  const dueDate = new Date(task.dueDate);
  const isOverdue = !task.completed && isPast(dueDate) && !isToday(dueDate);
  const isDueToday = isToday(dueDate);
  const isDueTomorrow = isTomorrow(dueDate);

  let dueDateVariant: "default" | "destructive" | "secondary" = "secondary";
  if (isOverdue) dueDateVariant = "destructive";
  else if (isDueToday) dueDateVariant = "default";

  return (
    <div
      className={`flex items-center gap-3 p-4 rounded-lg border ${
        task.completed ? "opacity-60" : ""
      }`}
      data-testid={`task-item-${task.id}`}
    >
      <Checkbox
        checked={task.completed}
        onCheckedChange={(checked) => onToggle(task.id, !!checked)}
        data-testid={`checkbox-task-${task.id}`}
      />
      <div className="flex-1 min-w-0">
        <p className={`font-medium ${task.completed ? "line-through" : ""}`} data-testid={`text-task-title-${task.id}`}>
          {task.title}
        </p>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          <Badge variant={dueDateVariant} className="gap-1.5 text-xs">
            <Calendar className="w-3 h-3" />
            {isDueToday && "اليوم"}
            {isDueTomorrow && "غداً"}
            {!isDueToday && !isDueTomorrow && format(dueDate, "d MMMM", { locale: ar })}
          </Badge>
          {subject && (
            <Badge variant="outline" className="gap-1.5 text-xs">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: subject.color }}
              />
              {subject.name}
            </Badge>
          )}
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onDelete(task.id)}
        data-testid={`button-delete-task-${task.id}`}
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}
