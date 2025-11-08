import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { InsertNote } from "@shared/schema";

interface AddNoteDialogProps {
  subjectId: string;
  onAdd: (note: InsertNote) => void;
}

export function AddNoteDialog({ subjectId, onAdd }: AddNoteDialogProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    onAdd({
      subjectId,
      title: title.trim(),
      content: content.trim(),
    });

    setTitle("");
    setContent("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-add-note">
          <Plus className="w-4 h-4 ml-2" />
          إضافة ملاحظة
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px]" dir="rtl">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>إضافة ملاحظة جديدة</DialogTitle>
            <DialogDescription>
              أضف ملاحظة جديدة لهذه المادة
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">العنوان</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="عنوان الملاحظة"
                data-testid="input-note-title"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="content">المحتوى</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="اكتب ملاحظتك هنا..."
                className="resize-none"
                rows={6}
                data-testid="input-note-content"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={!title.trim() || !content.trim()} data-testid="button-submit-note">
              إضافة
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
