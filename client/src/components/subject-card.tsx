import { BookOpen, FileText, CheckSquare, StickyNote } from "lucide-react";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Subject } from "@shared/schema";

interface SubjectCardProps {
  subject: Subject;
  notesCount: number;
  filesCount: number;
  tasksCount: number;
  onView: (id: string) => void;
}

export function SubjectCard({ subject, notesCount, filesCount, tasksCount, onView }: SubjectCardProps) {
  return (
    <Card className="hover-elevate" data-testid={`card-subject-${subject.id}`}>
      <CardHeader className="space-y-2">
        <div className="flex items-start gap-3">
          <div
            className="w-3 h-3 rounded-full mt-1.5"
            style={{ backgroundColor: subject.color }}
          />
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold truncate" data-testid={`text-subject-name-${subject.id}`}>
              {subject.name}
            </h3>
            {subject.description && (
              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                {subject.description}
              </p>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="gap-1.5" data-testid={`badge-notes-${subject.id}`}>
            <StickyNote className="w-3 h-3" />
            <span>{notesCount} ملاحظة</span>
          </Badge>
          <Badge variant="secondary" className="gap-1.5" data-testid={`badge-files-${subject.id}`}>
            <FileText className="w-3 h-3" />
            <span>{filesCount} ملف</span>
          </Badge>
          <Badge variant="secondary" className="gap-1.5" data-testid={`badge-tasks-${subject.id}`}>
            <CheckSquare className="w-3 h-3" />
            <span>{tasksCount} مهمة</span>
          </Badge>
        </div>
      </CardContent>
      <CardFooter>
        <Button 
          onClick={() => onView(subject.id)} 
          className="w-full"
          data-testid={`button-view-${subject.id}`}
        >
          <BookOpen className="w-4 h-4 ml-2" />
          عرض التفاصيل
        </Button>
      </CardFooter>
    </Card>
  );
}
