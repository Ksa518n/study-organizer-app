import { z } from "zod";

// ====================================================
// EXISTING SCHEMAS
// ====================================================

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
  googleCalendarId: z.string().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  _modified: z.string().optional(),
  _deleted: z.boolean().default(false),
});

export const noteSchema = z.object({
  id: z.string(),
  userId: z.string(),
  subjectId: z.string(),
  title: z.string().min(1, "عنوان الملاحظة مطلوب"),
  content: z.string().min(1, "محتوى الملاحظة مطلوب"),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
  _modified: z.string().optional(),
  _deleted: z.boolean().default(false),
});

export const fileSchema = z.object({
  id: z.string(),
  userId: z.string(),
  subjectId: z.string(),
  name: z.string().min(1, "اسم الملف مطلوب"),
  url: z.string().min(1, "رابط الملف مطلوب"),
  type: z.enum(["upload", "link"]),
  fileType: z.string().optional(),
  fileSize: z.number().optional(),
  createdAt: z.string(),
  _modified: z.string().optional(),
  _deleted: z.boolean().default(false),
});

export const taskSchema = z.object({
  id: z.string(),
  userId: z.string(),
  subjectId: z.string(),
  title: z.string().min(1, "عنوان المهمة مطلوب"),
  description: z.string().optional(),
  dueDate: z.string(),
  completed: z.boolean(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  googleTaskId: z.string().optional(),
  googleCalendarEventId: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
  _modified: z.string().optional(),
  _deleted: z.boolean().default(false),
});

// ====================================================
// NEW SCHEMAS FOR STUDY ORGANIZER 3.0
// ====================================================

// OTP Schema
export const otpCodeSchema = z.object({
  id: z.string(),
  email: z.string().email("البريد الإلكتروني غير صحيح"),
  code: z.string().length(6, "الرمز يجب أن يكون 6 أرقام"),
  purpose: z.enum(["signup", "login", "verify_email"]),
  attempts: z.number().default(0),
  verified: z.boolean().default(false),
  expiresAt: z.string(),
  createdAt: z.string(),
});

export const insertOtpCodeSchema = otpCodeSchema.omit({ 
  id: true, 
  attempts: true, 
  verified: true, 
  createdAt: true 
});

export const verifyOtpSchema = z.object({
  email: z.string().email("البريد الإلكتروني غير صحيح"),
  code: z.string().length(6, "الرمز يجب أن يكون 6 أرقام"),
  purpose: z.enum(["signup", "login", "verify_email"]),
});

// Google Tokens Schema
export const googleTokenSchema = z.object({
  id: z.string(),
  userId: z.string(),
  accessToken: z.string(),
  refreshToken: z.string(),
  tokenType: z.string().default("Bearer"),
  expiresAt: z.string(),
  scope: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const insertGoogleTokenSchema = googleTokenSchema.omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const updateGoogleTokenSchema = googleTokenSchema.omit({ 
  id: true, 
  userId: true,
  createdAt: true, 
  updatedAt: true 
}).partial();

// Share Links Schema
export const shareLinkSchema = z.object({
  id: z.string(),
  userId: z.string(),
  resourceType: z.enum(["subject", "note", "file"]),
  resourceId: z.string(),
  token: z.string(),
  passwordHash: z.string().optional(),
  maxViews: z.number().optional(),
  currentViews: z.number().default(0),
  expiresAt: z.string(),
  revoked: z.boolean().default(false),
  createdAt: z.string(),
});

export const insertShareLinkSchema = shareLinkSchema.omit({ 
  id: true, 
  token: true, 
  currentViews: true, 
  revoked: true, 
  createdAt: true 
});

export const createShareLinkSchema = z.object({
  resourceType: z.enum(["subject", "note", "file"]),
  resourceId: z.string(),
  password: z.string().optional(),
  maxViews: z.number().optional(),
  expiryHours: z.number().min(1).max(168).default(24),
});

export const updateShareLinkSchema = shareLinkSchema.omit({ 
  id: true, 
  userId: true,
  resourceType: true,
  resourceId: true,
  token: true,
  createdAt: true 
}).partial();

// Study Rooms Schema
export const studyRoomSchema = z.object({
  id: z.string(),
  ownerId: z.string(),
  name: z.string().min(1, "اسم الغرفة مطلوب"),
  description: z.string().optional(),
  inviteCode: z.string(),
  maxMembers: z.number().default(10),
  isActive: z.boolean().default(true),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const insertStudyRoomSchema = studyRoomSchema.omit({ 
  id: true, 
  inviteCode: true, 
  createdAt: true, 
  updatedAt: true 
});

export const updateStudyRoomSchema = studyRoomSchema.omit({ 
  id: true, 
  ownerId: true,
  inviteCode: true,
  createdAt: true, 
  updatedAt: true 
}).partial();

// Room Members Schema
export const roomMemberSchema = z.object({
  id: z.string(),
  roomId: z.string(),
  userId: z.string(),
  role: z.enum(["owner", "admin", "member"]).default("member"),
  permissions: z.array(z.string()).default(["view"]),
  joinedAt: z.string(),
});

export const insertRoomMemberSchema = roomMemberSchema.omit({ 
  id: true, 
  joinedAt: true 
});

export const updateRoomMemberSchema = roomMemberSchema.omit({ 
  id: true, 
  roomId: true,
  userId: true,
  joinedAt: true 
}).partial();

export const joinRoomSchema = z.object({
  inviteCode: z.string().min(1, "رمز الدعوة مطلوب"),
});

// Room Messages Schema
export const roomMessageSchema = z.object({
  id: z.string(),
  roomId: z.string(),
  userId: z.string(),
  content: z.string().min(1, "المحتوى مطلوب"),
  createdAt: z.string(),
});

export const insertRoomMessageSchema = roomMessageSchema.omit({ 
  id: true, 
  createdAt: true 
});

// Study Goals Schema
export const studyGoalSchema = z.object({
  id: z.string(),
  userId: z.string(),
  title: z.string().min(1, "عنوان الهدف مطلوب"),
  description: z.string().optional(),
  goalType: z.enum(["study_hours", "tasks_completed", "notes_created", "custom"]),
  targetValue: z.number().positive("القيمة المستهدفة يجب أن تكون موجبة"),
  currentValue: z.number().default(0),
  period: z.enum(["daily", "weekly", "monthly"]),
  startDate: z.string(),
  endDate: z.string(),
  completed: z.boolean().default(false),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const insertStudyGoalSchema = studyGoalSchema.omit({ 
  id: true, 
  currentValue: true, 
  completed: true, 
  createdAt: true, 
  updatedAt: true 
});

export const updateStudyGoalSchema = studyGoalSchema.omit({ 
  id: true, 
  userId: true,
  createdAt: true, 
  updatedAt: true 
}).partial();

// Reminders Schema
export const reminderSchema = z.object({
  id: z.string(),
  userId: z.string(),
  taskId: z.string().optional(),
  title: z.string().min(1, "عنوان التذكير مطلوب"),
  message: z.string().optional(),
  remindAt: z.string(),
  sent: z.boolean().default(false),
  snoozedUntil: z.string().optional(),
  createdAt: z.string(),
});

export const insertReminderSchema = reminderSchema.omit({ 
  id: true, 
  sent: true, 
  createdAt: true 
});

export const updateReminderSchema = reminderSchema.omit({ 
  id: true, 
  userId: true,
  createdAt: true 
}).partial();

export const snoozeReminderSchema = z.object({
  minutes: z.number().min(5).max(1440),
});

// Activity Logs Schema
export const activityLogSchema = z.object({
  id: z.string(),
  userId: z.string(),
  activityType: z.enum([
    "task_created", 
    "task_completed", 
    "note_created", 
    "file_uploaded", 
    "study_session", 
    "goal_achieved"
  ]),
  resourceType: z.string().optional(),
  resourceId: z.string().optional(),
  metadata: z.record(z.any()).optional(),
  duration: z.number().optional(),
  createdAt: z.string(),
});

export const insertActivityLogSchema = activityLogSchema.omit({ 
  id: true, 
  createdAt: true 
});

// Sync Queue Schema
export const syncQueueSchema = z.object({
  id: z.string(),
  userId: z.string(),
  tableName: z.string(),
  recordId: z.string(),
  operation: z.enum(["INSERT", "UPDATE", "DELETE"]),
  payload: z.record(z.any()),
  synced: z.boolean().default(false),
  retryCount: z.number().default(0),
  createdAt: z.string(),
});

export const insertSyncQueueSchema = syncQueueSchema.omit({ 
  id: true, 
  synced: true, 
  retryCount: true, 
  createdAt: true 
});

// ====================================================
// INSERT SCHEMAS (Existing)
// ====================================================

export const insertUserProfileSchema = userProfileSchema.omit({ id: true, createdAt: true });
export const updateUserProfileSchema = userProfileSchema.omit({ id: true, createdAt: true }).partial();

export const insertSubjectSchema = subjectSchema.omit({ 
  id: true, 
  userId: true, 
  createdAt: true, 
  updatedAt: true, 
  _modified: true, 
  _deleted: true 
});

export const insertNoteSchema = noteSchema.omit({ 
  id: true, 
  createdAt: true, 
  userId: true, 
  updatedAt: true, 
  _modified: true, 
  _deleted: true 
});

export const insertFileSchema = fileSchema.omit({ 
  id: true, 
  createdAt: true, 
  userId: true, 
  _modified: true, 
  _deleted: true 
});

export const insertTaskSchema = taskSchema.omit({ 
  id: true, 
  createdAt: true, 
  userId: true, 
  updatedAt: true, 
  _modified: true, 
  _deleted: true 
});

// ====================================================
// TYPE EXPORTS
// ====================================================

// Existing Types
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

// New Types
export type OtpCode = z.infer<typeof otpCodeSchema>;
export type InsertOtpCode = z.infer<typeof insertOtpCodeSchema>;
export type VerifyOtp = z.infer<typeof verifyOtpSchema>;

export type GoogleToken = z.infer<typeof googleTokenSchema>;
export type InsertGoogleToken = z.infer<typeof insertGoogleTokenSchema>;
export type UpdateGoogleToken = z.infer<typeof updateGoogleTokenSchema>;

export type ShareLink = z.infer<typeof shareLinkSchema>;
export type InsertShareLink = z.infer<typeof insertShareLinkSchema>;
export type UpdateShareLink = z.infer<typeof updateShareLinkSchema>;
export type CreateShareLink = z.infer<typeof createShareLinkSchema>;

export type StudyRoom = z.infer<typeof studyRoomSchema>;
export type InsertStudyRoom = z.infer<typeof insertStudyRoomSchema>;
export type UpdateStudyRoom = z.infer<typeof updateStudyRoomSchema>;

export type RoomMember = z.infer<typeof roomMemberSchema>;
export type InsertRoomMember = z.infer<typeof insertRoomMemberSchema>;
export type UpdateRoomMember = z.infer<typeof updateRoomMemberSchema>;
export type JoinRoom = z.infer<typeof joinRoomSchema>;

export type RoomMessage = z.infer<typeof roomMessageSchema>;
export type InsertRoomMessage = z.infer<typeof insertRoomMessageSchema>;

export type StudyGoal = z.infer<typeof studyGoalSchema>;
export type InsertStudyGoal = z.infer<typeof insertStudyGoalSchema>;
export type UpdateStudyGoal = z.infer<typeof updateStudyGoalSchema>;

export type Reminder = z.infer<typeof reminderSchema>;
export type InsertReminder = z.infer<typeof insertReminderSchema>;
export type UpdateReminder = z.infer<typeof updateReminderSchema>;
export type SnoozeReminder = z.infer<typeof snoozeReminderSchema>;

export type ActivityLog = z.infer<typeof activityLogSchema>;
export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;

export type SyncQueue = z.infer<typeof syncQueueSchema>;
export type InsertSyncQueue = z.infer<typeof insertSyncQueueSchema>;

// Analytics Types
export type ActivityStats = {
  totalTasks: number;
  completedTasks: number;
  totalNotes: number;
  totalFiles: number;
  studyTimeHours: number;
  weeklyActivity: Array<{
    day: string;
    tasksCompleted: number;
    notesCreated: number;
    studyHours: number;
  }>;
  subjectDistribution: Array<{
    subjectName: string;
    taskCount: number;
    noteCount: number;
    fileCount: number;
  }>;
};

export type GoalProgress = {
  goalId: string;
  progress: number;
  remaining: number;
  percentComplete: number;
  isCompleted: boolean;
  daysRemaining: number;
};
