import { z } from "zod";

export const subjectSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "اسم المادة مطلوب"),
  color: z.string().min(1, "اللون مطلوب"),
  description: z.string().optional(),
});

export const noteSchema = z.object({
  id: z.string(),
  subjectId: z.string(),
  title: z.string().min(1, "عنوان الملاحظة مطلوب"),
  content: z.string().min(1, "محتوى الملاحظة مطلوب"),
  createdAt: z.string(),
});

export const fileSchema = z.object({
  id: z.string(),
  subjectId: z.string(),
  name: z.string().min(1, "اسم الملف مطلوب"),
  url: z.string().min(1, "رابط الملف مطلوب"),
  type: z.enum(["upload", "link"]),
  createdAt: z.string(),
});

export const taskSchema = z.object({
  id: z.string(),
  subjectId: z.string(),
  title: z.string().min(1, "عنوان المهمة مطلوب"),
  dueDate: z.string(),
  completed: z.boolean(),
  createdAt: z.string(),
});

export const insertSubjectSchema = subjectSchema.omit({ id: true });
export const insertNoteSchema = noteSchema.omit({ id: true, createdAt: true });
export const insertFileSchema = fileSchema.omit({ id: true, createdAt: true });
export const insertTaskSchema = taskSchema.omit({ id: true, createdAt: true });

export type Subject = z.infer<typeof subjectSchema>;
export type Note = z.infer<typeof noteSchema>;
export type File = z.infer<typeof fileSchema>;
export type Task = z.infer<typeof taskSchema>;

export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type InsertNote = z.infer<typeof insertNoteSchema>;
export type InsertFile = z.infer<typeof insertFileSchema>;
export type InsertTask = z.infer<typeof insertTaskSchema>;
