import { z } from "zod";

export const userProfileSchema = z.object({
  id: z.string(),
  email: z.string().email("البريد الإلكتروني غير صحيح"),
  fullName: z.string().min(1, "الاسم مطلوب"),
  avatarUrl: z.string().optional(),
  createdAt: z.string(),
});

export const userStatsSchema = z.object({
  userId: z.string(),
  totalStudyTime: z.number().default(0),
  completedTasks: z.number().default(0),
  currentStreak: z.number().default(0),
  longestStreak: z.number().default(0),
  achievementsUnlocked: z.number().default(0),
});

export const achievementSchema = z.object({
  id: z.string(),
  userId: z.string(),
  type: z.enum(["first_task", "week_streak", "month_streak", "tasks_10", "tasks_50", "tasks_100", "subjects_5", "perfect_week"]),
  unlockedAt: z.string(),
  title: z.string(),
  description: z.string(),
});

export const subjectSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string().min(1, "اسم المادة مطلوب"),
  color: z.string().min(1, "اللون مطلوب"),
  description: z.string().optional(),
});

export const noteSchema = z.object({
  id: z.string(),
  userId: z.string(),
  subjectId: z.string(),
  title: z.string().min(1, "عنوان الملاحظة مطلوب"),
  content: z.string().min(1, "محتوى الملاحظة مطلوب"),
  createdAt: z.string(),
});

export const fileSchema = z.object({
  id: z.string(),
  userId: z.string(),
  subjectId: z.string(),
  name: z.string().min(1, "اسم الملف مطلوب"),
  url: z.string().min(1, "رابط الملف مطلوب"),
  type: z.enum(["upload", "link"]),
  createdAt: z.string(),
});

export const taskSchema = z.object({
  id: z.string(),
  userId: z.string(),
  subjectId: z.string(),
  title: z.string().min(1, "عنوان المهمة مطلوب"),
  dueDate: z.string(),
  completed: z.boolean(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  createdAt: z.string(),
});

export const insertUserProfileSchema = userProfileSchema.omit({ id: true, createdAt: true });
export const updateUserProfileSchema = userProfileSchema.omit({ id: true, createdAt: true }).partial();

export const insertSubjectSchema = subjectSchema.omit({ id: true, userId: true });
export const insertNoteSchema = noteSchema.omit({ id: true, createdAt: true, userId: true });
export const insertFileSchema = fileSchema.omit({ id: true, createdAt: true, userId: true });
export const insertTaskSchema = taskSchema.omit({ id: true, createdAt: true, userId: true });

export type UserProfile = z.infer<typeof userProfileSchema>;
export type UserStats = z.infer<typeof userStatsSchema>;
export type Achievement = z.infer<typeof achievementSchema>;
export type Subject = z.infer<typeof subjectSchema>;
export type Note = z.infer<typeof noteSchema>;
export type File = z.infer<typeof fileSchema>;
export type Task = z.infer<typeof taskSchema>;

export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UpdateUserProfile = z.infer<typeof updateUserProfileSchema>;
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type InsertNote = z.infer<typeof insertNoteSchema>;
export type InsertFile = z.infer<typeof insertFileSchema>;
export type InsertTask = z.infer<typeof insertTaskSchema>;
