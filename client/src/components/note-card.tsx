import { Trash2 } from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Note } from "@shared/schema";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

interface NoteCardProps {
  note: Note;
  onDelete: (id: string) => void;
}

export function NoteCard({ note, onDelete }: NoteCardProps) {
  return (
    <Card data-testid={`card-note-${note.id}`}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-3">
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold truncate" data-testid={`text-note-title-${note.id}`}>
            {note.title}
          </h4>
          <p className="text-xs text-muted-foreground mt-1">
            {format(new Date(note.createdAt), "d MMMM yyyy", { locale: ar })}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onDelete(note.id)}
          data-testid={`button-delete-note-${note.id}`}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
          {note.content}
        </p>
      </CardContent>
    </Card>
  );
}
