import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { ArrowRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { NoteCard } from "@/components/note-card";
import { TaskItem } from "@/components/task-item";
import { FileItem } from "@/components/file-item";
import { AddNoteDialog } from "@/components/add-note-dialog";
import { AddTaskDialog } from "@/components/add-task-dialog";
import { AddFileDialog } from "@/components/add-file-dialog";
import { localStorageAPI } from "@/lib/storage";
import type { Subject, Note, Task, File } from "@shared/schema";

export default function SubjectDetailsPage() {
  const [, params] = useRoute("/subject/:id");
  const [, setLocation] = useLocation();
  const [subject, setSubject] = useState<Subject | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [files, setFiles] = useState<File[]>([]);

  const subjectId = params?.id || "";

  useEffect(() => {
    loadSubject();
  }, [subjectId]);

  const loadSubject = () => {
    const subj = localStorageAPI.subjects.getById(subjectId);
    if (!subj) {
      setLocation("/subjects");
      return;
    }
    setSubject(subj);
    setNotes(localStorageAPI.notes.getBySubject(subjectId));
    setTasks(localStorageAPI.tasks.getBySubject(subjectId));
    setFiles(localStorageAPI.files.getBySubject(subjectId));
  };

  const handleDeleteSubject = () => {
    localStorageAPI.subjects.delete(subjectId);
    setLocation("/subjects");
  };

  const handleAddNote = (note: any) => {
    localStorageAPI.notes.create(note);
    loadSubject();
  };

  const handleDeleteNote = (id: string) => {
    localStorageAPI.notes.delete(id);
    loadSubject();
  };

  const handleAddTask = (task: any) => {
    localStorageAPI.tasks.create(task);
    loadSubject();
  };

  const handleToggleTask = (id: string, completed: boolean) => {
    localStorageAPI.tasks.update(id, { completed });
    loadSubject();
  };

  const handleDeleteTask = (id: string) => {
    localStorageAPI.tasks.delete(id);
    loadSubject();
  };

  const handleAddFile = (file: any) => {
    localStorageAPI.files.create(file);
    loadSubject();
  };

  const handleDeleteFile = (id: string) => {
    localStorageAPI.files.delete(id);
    loadSubject();
  };

  if (!subject) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <Button
            variant="ghost"
            onClick={() => setLocation("/subjects")}
            className="mb-4 pr-0"
            data-testid="button-back"
          >
            <ArrowRight className="w-4 h-4 ml-2" />
            العودة للمواد
          </Button>
          <div className="flex items-center gap-3">
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: subject.color }}
            />
            <h1 className="text-3xl font-bold" data-testid="text-subject-name">
              {subject.name}
            </h1>
          </div>
          {subject.description && (
            <p className="text-muted-foreground mt-2">{subject.description}</p>
          )}
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="icon" data-testid="button-delete-subject">
              <Trash2 className="w-4 h-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent dir="rtl">
            <AlertDialogHeader>
              <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
              <AlertDialogDescription>
                سيتم حذف المادة وجميع الملاحظات والملفات والمهام المرتبطة بها
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel data-testid="button-cancel-delete">إلغاء</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteSubject} data-testid="button-confirm-delete">
                حذف
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <Tabs defaultValue="notes" className="w-full">
        <TabsList>
          <TabsTrigger value="notes" data-testid="tab-notes">
            الملاحظات ({notes.length})
          </TabsTrigger>
          <TabsTrigger value="files" data-testid="tab-files">
            الملفات ({files.length})
          </TabsTrigger>
          <TabsTrigger value="tasks" data-testid="tab-tasks">
            المهام ({tasks.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="notes" className="space-y-4 mt-6">
          <AddNoteDialog subjectId={subjectId} onAdd={handleAddNote} />
          {notes.length === 0 ? (
            <p className="text-center text-muted-foreground py-8" data-testid="text-no-notes">
              لا توجد ملاحظات بعد
            </p>
          ) : (
            <div className="space-y-4">
              {notes.map((note) => (
                <NoteCard key={note.id} note={note} onDelete={handleDeleteNote} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="files" className="space-y-4 mt-6">
          <AddFileDialog subjectId={subjectId} onAdd={handleAddFile} />
          {files.length === 0 ? (
            <p className="text-center text-muted-foreground py-8" data-testid="text-no-files">
              لا توجد ملفات بعد
            </p>
          ) : (
            <div className="space-y-4">
              {files.map((file) => (
                <FileItem key={file.id} file={file} onDelete={handleDeleteFile} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="tasks" className="space-y-4 mt-6">
          <AddTaskDialog subjectId={subjectId} onAdd={handleAddTask} />
          {tasks.length === 0 ? (
            <p className="text-center text-muted-foreground py-8" data-testid="text-no-tasks">
              لا توجد مهام بعد
            </p>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={handleToggleTask}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
