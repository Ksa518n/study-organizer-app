-- ====================================================
-- Supabase Database Schema for Study Organizer 3.0
-- Advanced Features: OTP, Google Sync, Share Links, 
-- Study Rooms, Goals, Reminders, Analytics, Offline Sync
-- ====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ====================================================
-- EXISTING TABLES (From v1)
-- ====================================================

-- 1. User Profiles
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 2. User Stats
CREATE TABLE IF NOT EXISTS public.user_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  total_study_time INTEGER DEFAULT 0 NOT NULL,
  completed_tasks INTEGER DEFAULT 0 NOT NULL,
  current_streak INTEGER DEFAULT 0 NOT NULL,
  longest_streak INTEGER DEFAULT 0 NOT NULL,
  achievements_unlocked INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3. Achievements
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('first_task', 'week_streak', 'month_streak', 'tasks_10', 'tasks_50', 'tasks_100', 'subjects_5', 'perfect_week')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, type)
);

-- 4. Subjects
CREATE TABLE IF NOT EXISTS public.subjects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  description TEXT,
  google_calendar_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  _modified TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  _deleted BOOLEAN DEFAULT FALSE NOT NULL
);

-- 5. Notes
CREATE TABLE IF NOT EXISTS public.notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  _modified TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  _deleted BOOLEAN DEFAULT FALSE NOT NULL
);

-- 6. Files
CREATE TABLE IF NOT EXISTS public.files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('upload', 'link')),
  file_type TEXT,
  file_size BIGINT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  _modified TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  _deleted BOOLEAN DEFAULT FALSE NOT NULL
);

-- 7. Tasks
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  due_date TIMESTAMPTZ NOT NULL,
  completed BOOLEAN DEFAULT FALSE NOT NULL,
  priority TEXT DEFAULT 'medium' NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
  google_task_id TEXT,
  google_calendar_event_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  _modified TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  _deleted BOOLEAN DEFAULT FALSE NOT NULL
);

-- ====================================================
-- NEW TABLES FOR STUDY ORGANIZER 3.0
-- ====================================================

-- 8. OTP Codes (No user_id - for unauthenticated users)
CREATE TABLE IF NOT EXISTS public.otp_codes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL,
  code TEXT NOT NULL,
  purpose TEXT NOT NULL CHECK (purpose IN ('signup', 'login', 'verify_email')),
  attempts INTEGER DEFAULT 0 NOT NULL,
  verified BOOLEAN DEFAULT FALSE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 9. Google OAuth Tokens
CREATE TABLE IF NOT EXISTS public.google_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  token_type TEXT DEFAULT 'Bearer',
  expires_at TIMESTAMPTZ NOT NULL,
  scope TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 10. Share Links
CREATE TABLE IF NOT EXISTS public.share_links (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  resource_type TEXT NOT NULL CHECK (resource_type IN ('subject', 'note', 'file')),
  resource_id UUID NOT NULL,
  token TEXT NOT NULL UNIQUE,
  password_hash TEXT,
  max_views INTEGER,
  current_views INTEGER DEFAULT 0 NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 11. Study Rooms
CREATE TABLE IF NOT EXISTS public.study_rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  invite_code TEXT NOT NULL UNIQUE,
  max_members INTEGER DEFAULT 10,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 12. Room Members
CREATE TABLE IF NOT EXISTS public.room_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id UUID REFERENCES public.study_rooms(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  permissions TEXT[] DEFAULT ARRAY['view']::TEXT[],
  joined_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(room_id, user_id)
);

-- 13. Room Messages
CREATE TABLE IF NOT EXISTS public.room_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id UUID REFERENCES public.study_rooms(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 14. Study Goals
CREATE TABLE IF NOT EXISTS public.study_goals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  goal_type TEXT NOT NULL CHECK (goal_type IN ('study_hours', 'tasks_completed', 'notes_created', 'custom')),
  target_value NUMERIC NOT NULL,
  current_value NUMERIC DEFAULT 0 NOT NULL,
  period TEXT NOT NULL CHECK (period IN ('daily', 'weekly', 'monthly')),
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  completed BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 15. Reminders
CREATE TABLE IF NOT EXISTS public.reminders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT,
  remind_at TIMESTAMPTZ NOT NULL,
  sent BOOLEAN DEFAULT FALSE NOT NULL,
  snoozed_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 16. Activity Logs
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('task_created', 'task_completed', 'note_created', 'file_uploaded', 'study_session', 'goal_achieved')),
  resource_type TEXT,
  resource_id UUID,
  metadata JSONB,
  duration INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 17. Sync Queue
CREATE TABLE IF NOT EXISTS public.sync_queue (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  operation TEXT NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
  payload JSONB NOT NULL,
  synced BOOLEAN DEFAULT FALSE NOT NULL,
  retry_count INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ====================================================
-- CREATE INDEXES FOR PERFORMANCE
-- ====================================================

-- Existing tables
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON public.user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_stats_user_id ON public.user_stats(user_id);
CREATE INDEX IF NOT EXISTS idx_achievements_user_id ON public.achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_subjects_user_id ON public.subjects(user_id);
CREATE INDEX IF NOT EXISTS idx_subjects_modified ON public.subjects(_modified);
CREATE INDEX IF NOT EXISTS idx_notes_user_id ON public.notes(user_id);
CREATE INDEX IF NOT EXISTS idx_notes_subject_id ON public.notes(subject_id);
CREATE INDEX IF NOT EXISTS idx_notes_modified ON public.notes(_modified);
CREATE INDEX IF NOT EXISTS idx_files_user_id ON public.files(user_id);
CREATE INDEX IF NOT EXISTS idx_files_subject_id ON public.files(subject_id);
CREATE INDEX IF NOT EXISTS idx_files_modified ON public.files(_modified);
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON public.tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_subject_id ON public.tasks(subject_id);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON public.tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_modified ON public.tasks(_modified);

-- New tables
CREATE INDEX IF NOT EXISTS idx_otp_codes_email ON public.otp_codes(email);
CREATE INDEX IF NOT EXISTS idx_otp_codes_expires_at ON public.otp_codes(expires_at);
CREATE INDEX IF NOT EXISTS idx_share_links_token ON public.share_links(token);
CREATE INDEX IF NOT EXISTS idx_share_links_user_id ON public.share_links(user_id);
CREATE INDEX IF NOT EXISTS idx_share_links_expires_at ON public.share_links(expires_at);
CREATE INDEX IF NOT EXISTS idx_study_rooms_owner_id ON public.study_rooms(owner_id);
CREATE INDEX IF NOT EXISTS idx_study_rooms_invite_code ON public.study_rooms(invite_code);
CREATE INDEX IF NOT EXISTS idx_room_members_room_id ON public.room_members(room_id);
CREATE INDEX IF NOT EXISTS idx_room_members_user_id ON public.room_members(user_id);
CREATE INDEX IF NOT EXISTS idx_room_messages_room_id ON public.room_messages(room_id);
CREATE INDEX IF NOT EXISTS idx_room_messages_created_at ON public.room_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_study_goals_user_id ON public.study_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_study_goals_end_date ON public.study_goals(end_date);
CREATE INDEX IF NOT EXISTS idx_reminders_user_id ON public.reminders(user_id);
CREATE INDEX IF NOT EXISTS idx_reminders_remind_at ON public.reminders(remind_at);
CREATE INDEX IF NOT EXISTS idx_reminders_sent ON public.reminders(sent);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON public.activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_activity_type ON public.activity_logs(activity_type);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON public.activity_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_sync_queue_user_id ON public.sync_queue(user_id);
CREATE INDEX IF NOT EXISTS idx_sync_queue_synced ON public.sync_queue(synced);

-- ====================================================
-- ENABLE ROW LEVEL SECURITY
-- ====================================================

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otp_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.google_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.share_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_queue ENABLE ROW LEVEL SECURITY;

-- ====================================================
-- RLS POLICIES
-- ====================================================

-- User Profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON public.user_profiles;
CREATE POLICY "Users can view their own profile" ON public.user_profiles FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.user_profiles;
CREATE POLICY "Users can insert their own profile" ON public.user_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.user_profiles;
CREATE POLICY "Users can update their own profile" ON public.user_profiles FOR UPDATE USING (auth.uid() = user_id);

-- User Stats
DROP POLICY IF EXISTS "Users can view their own stats" ON public.user_stats;
CREATE POLICY "Users can view their own stats" ON public.user_stats FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own stats" ON public.user_stats;
CREATE POLICY "Users can insert their own stats" ON public.user_stats FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own stats" ON public.user_stats;
CREATE POLICY "Users can update their own stats" ON public.user_stats FOR UPDATE USING (auth.uid() = user_id);

-- Achievements
DROP POLICY IF EXISTS "Users can view their own achievements" ON public.achievements;
CREATE POLICY "Users can view their own achievements" ON public.achievements FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own achievements" ON public.achievements;
CREATE POLICY "Users can insert their own achievements" ON public.achievements FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own achievements" ON public.achievements;
CREATE POLICY "Users can delete their own achievements" ON public.achievements FOR DELETE USING (auth.uid() = user_id);

-- Subjects
DROP POLICY IF EXISTS "Users can view their own subjects" ON public.subjects;
CREATE POLICY "Users can view their own subjects" ON public.subjects FOR SELECT USING (auth.uid() = user_id AND NOT _deleted);

DROP POLICY IF EXISTS "Users can insert their own subjects" ON public.subjects;
CREATE POLICY "Users can insert their own subjects" ON public.subjects FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own subjects" ON public.subjects;
CREATE POLICY "Users can update their own subjects" ON public.subjects FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own subjects" ON public.subjects;
CREATE POLICY "Users can delete their own subjects" ON public.subjects FOR DELETE USING (auth.uid() = user_id);

-- Notes
DROP POLICY IF EXISTS "Users can view their own notes" ON public.notes;
CREATE POLICY "Users can view their own notes" ON public.notes FOR SELECT USING (auth.uid() = user_id AND NOT _deleted);

DROP POLICY IF EXISTS "Users can insert their own notes" ON public.notes;
CREATE POLICY "Users can insert their own notes" ON public.notes FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own notes" ON public.notes;
CREATE POLICY "Users can update their own notes" ON public.notes FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own notes" ON public.notes;
CREATE POLICY "Users can delete their own notes" ON public.notes FOR DELETE USING (auth.uid() = user_id);

-- Files
DROP POLICY IF EXISTS "Users can view their own files" ON public.files;
CREATE POLICY "Users can view their own files" ON public.files FOR SELECT USING (auth.uid() = user_id AND NOT _deleted);

DROP POLICY IF EXISTS "Users can insert their own files" ON public.files;
CREATE POLICY "Users can insert their own files" ON public.files FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own files" ON public.files;
CREATE POLICY "Users can update their own files" ON public.files FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own files" ON public.files;
CREATE POLICY "Users can delete their own files" ON public.files FOR DELETE USING (auth.uid() = user_id);

-- Tasks
DROP POLICY IF EXISTS "Users can view their own tasks" ON public.tasks;
CREATE POLICY "Users can view their own tasks" ON public.tasks FOR SELECT USING (auth.uid() = user_id AND NOT _deleted);

DROP POLICY IF EXISTS "Users can insert their own tasks" ON public.tasks;
CREATE POLICY "Users can insert their own tasks" ON public.tasks FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own tasks" ON public.tasks;
CREATE POLICY "Users can update their own tasks" ON public.tasks FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own tasks" ON public.tasks;
CREATE POLICY "Users can delete their own tasks" ON public.tasks FOR DELETE USING (auth.uid() = user_id);

-- OTP Codes: NO DIRECT ACCESS - Use RPC functions only for security
-- No public policies = complete lockdown except via secure RPC functions

-- Google Tokens
DROP POLICY IF EXISTS "Users can view their own google tokens" ON public.google_tokens;
CREATE POLICY "Users can view their own google tokens" ON public.google_tokens FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own google tokens" ON public.google_tokens;
CREATE POLICY "Users can insert their own google tokens" ON public.google_tokens FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own google tokens" ON public.google_tokens;
CREATE POLICY "Users can update their own google tokens" ON public.google_tokens FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own google tokens" ON public.google_tokens;
CREATE POLICY "Users can delete their own google tokens" ON public.google_tokens FOR DELETE USING (auth.uid() = user_id);

-- Share Links: Owner access for management, public access via RPC only
DROP POLICY IF EXISTS "Users can view their own share links" ON public.share_links;
CREATE POLICY "Users can view their own share links" ON public.share_links 
FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create share links for their own resources" ON public.share_links;
CREATE POLICY "Users can create share links for their own resources" ON public.share_links 
FOR INSERT WITH CHECK (
  auth.uid() = user_id AND
  (
    (resource_type = 'subject' AND EXISTS (SELECT 1 FROM public.subjects WHERE id = resource_id AND user_id = auth.uid())) OR
    (resource_type = 'note' AND EXISTS (SELECT 1 FROM public.notes WHERE id = resource_id AND user_id = auth.uid())) OR
    (resource_type = 'file' AND EXISTS (SELECT 1 FROM public.files WHERE id = resource_id AND user_id = auth.uid()))
  )
);

DROP POLICY IF EXISTS "Users can update their own share links" ON public.share_links;
CREATE POLICY "Users can update their own share links" ON public.share_links 
FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id AND 
  user_id = (SELECT user_id FROM public.share_links WHERE id = share_links.id) AND
  resource_id = (SELECT resource_id FROM public.share_links WHERE id = share_links.id) AND
  resource_type = (SELECT resource_type FROM public.share_links WHERE id = share_links.id)
);

DROP POLICY IF EXISTS "Users can delete their own share links" ON public.share_links;
CREATE POLICY "Users can delete their own share links" ON public.share_links 
FOR DELETE USING (auth.uid() = user_id);

-- Public anonymous access handled via RPC function only (not direct policies)

-- Study Rooms
DROP POLICY IF EXISTS "Users can view rooms they are members of" ON public.study_rooms;
CREATE POLICY "Users can view rooms they are members of" ON public.study_rooms 
FOR SELECT USING (
  auth.uid() = owner_id OR 
  EXISTS (SELECT 1 FROM public.room_members WHERE room_id = id AND user_id = auth.uid())
);

DROP POLICY IF EXISTS "Users can create study rooms" ON public.study_rooms;
CREATE POLICY "Users can create study rooms" ON public.study_rooms FOR INSERT WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Room owners can update their rooms" ON public.study_rooms;
CREATE POLICY "Room owners can update their rooms" ON public.study_rooms FOR UPDATE USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Room owners can delete their rooms" ON public.study_rooms;
CREATE POLICY "Room owners can delete their rooms" ON public.study_rooms FOR DELETE USING (auth.uid() = owner_id);

-- Room Members
DROP POLICY IF EXISTS "Users can view members of their rooms" ON public.room_members;
CREATE POLICY "Users can view members of their rooms" ON public.room_members 
FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.room_members rm WHERE rm.room_id = room_id AND rm.user_id = auth.uid())
);

DROP POLICY IF EXISTS "Users can join rooms" ON public.room_members;
CREATE POLICY "Users can join rooms" ON public.room_members FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Room admins can update members" ON public.room_members;
CREATE POLICY "Room admins can update members" ON public.room_members 
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.room_members rm 
    WHERE rm.room_id = room_id 
    AND rm.user_id = auth.uid() 
    AND rm.role IN ('owner', 'admin')
  )
);

DROP POLICY IF EXISTS "Users can leave rooms" ON public.room_members;
CREATE POLICY "Users can leave rooms" ON public.room_members FOR DELETE USING (auth.uid() = user_id);

-- Room Messages
DROP POLICY IF EXISTS "Room members can view messages" ON public.room_messages;
CREATE POLICY "Room members can view messages" ON public.room_messages 
FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.room_members WHERE room_id = room_messages.room_id AND user_id = auth.uid())
);

DROP POLICY IF EXISTS "Room members can send messages" ON public.room_messages;
CREATE POLICY "Room members can send messages" ON public.room_messages 
FOR INSERT WITH CHECK (
  auth.uid() = user_id AND
  EXISTS (SELECT 1 FROM public.room_members WHERE room_id = room_messages.room_id AND user_id = auth.uid())
);

-- Study Goals
DROP POLICY IF EXISTS "Users can view their own goals" ON public.study_goals;
CREATE POLICY "Users can view their own goals" ON public.study_goals FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create goals" ON public.study_goals;
CREATE POLICY "Users can create goals" ON public.study_goals FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own goals" ON public.study_goals;
CREATE POLICY "Users can update their own goals" ON public.study_goals FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own goals" ON public.study_goals;
CREATE POLICY "Users can delete their own goals" ON public.study_goals FOR DELETE USING (auth.uid() = user_id);

-- Reminders
DROP POLICY IF EXISTS "Users can view their own reminders" ON public.reminders;
CREATE POLICY "Users can view their own reminders" ON public.reminders FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create reminders" ON public.reminders;
CREATE POLICY "Users can create reminders" ON public.reminders FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own reminders" ON public.reminders;
CREATE POLICY "Users can update their own reminders" ON public.reminders FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own reminders" ON public.reminders;
CREATE POLICY "Users can delete their own reminders" ON public.reminders FOR DELETE USING (auth.uid() = user_id);

-- Activity Logs
DROP POLICY IF EXISTS "Users can view their own activity logs" ON public.activity_logs;
CREATE POLICY "Users can view their own activity logs" ON public.activity_logs FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create activity logs" ON public.activity_logs;
CREATE POLICY "Users can create activity logs" ON public.activity_logs FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Sync Queue
DROP POLICY IF EXISTS "Users can view their own sync queue" ON public.sync_queue;
CREATE POLICY "Users can view their own sync queue" ON public.sync_queue FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create sync queue items" ON public.sync_queue;
CREATE POLICY "Users can create sync queue items" ON public.sync_queue FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own sync queue" ON public.sync_queue;
CREATE POLICY "Users can update their own sync queue" ON public.sync_queue FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own sync queue" ON public.sync_queue;
CREATE POLICY "Users can delete their own sync queue" ON public.sync_queue FOR DELETE USING (auth.uid() = user_id);

-- ====================================================
-- TRIGGER FUNCTIONS
-- ====================================================

-- Update _modified and updated_at timestamp
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW._modified = NOW();
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Update updated_at timestamp only
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Auto-create user profile and stats
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (user_id, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'مستخدم جديد')
  );

  INSERT INTO public.user_stats (user_id)
  VALUES (NEW.id);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Clean expired OTP codes
CREATE OR REPLACE FUNCTION clean_expired_otp_codes()
RETURNS void AS $$
BEGIN
  DELETE FROM public.otp_codes WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Clean expired share links
CREATE OR REPLACE FUNCTION clean_expired_share_links()
RETURNS void AS $$
BEGIN
  UPDATE public.share_links SET revoked = TRUE WHERE expires_at < NOW() AND NOT revoked;
END;
$$ LANGUAGE plpgsql;

-- Prevent modification of immutable share_links fields
CREATE OR REPLACE FUNCTION prevent_share_link_key_changes()
RETURNS TRIGGER AS $$
BEGIN
  -- Prevent changes to critical fields that define the share link
  IF OLD.user_id != NEW.user_id THEN
    RAISE EXCEPTION 'لا يمكن تغيير مالك الرابط';
  END IF;
  
  IF OLD.resource_id != NEW.resource_id THEN
    RAISE EXCEPTION 'لا يمكن تغيير المصدر المشارك';
  END IF;
  
  IF OLD.resource_type != NEW.resource_type THEN
    RAISE EXCEPTION 'لا يمكن تغيير نوع المصدر';
  END IF;
  
  IF OLD.token != NEW.token THEN
    RAISE EXCEPTION 'لا يمكن تغيير رمز الرابط';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ====================================================
-- SECURE RPC FUNCTIONS FOR OTP (Called from backend only)
-- ====================================================

-- Create OTP code (called from backend with rate limiting)
CREATE OR REPLACE FUNCTION public.create_otp_code(
  p_email TEXT,
  p_purpose TEXT
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_code TEXT;
  v_expires_at TIMESTAMPTZ;
  v_result JSON;
BEGIN
  -- Rate limiting: max 5 OTPs per hour
  IF (SELECT COUNT(*) FROM public.otp_codes 
      WHERE email = p_email 
      AND created_at > NOW() - INTERVAL '1 hour') >= 5 THEN
    RAISE EXCEPTION 'تم تجاوز الحد المسموح. يرجى المحاولة لاحقاً';
  END IF;

  -- Delete old OTP codes for this email + purpose
  DELETE FROM public.otp_codes WHERE email = p_email AND purpose = p_purpose;

  -- Generate 6-digit code
  v_code := LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
  v_expires_at := NOW() + INTERVAL '10 minutes';

  -- Insert new OTP
  INSERT INTO public.otp_codes (email, code, purpose, expires_at)
  VALUES (p_email, v_code, p_purpose, v_expires_at);

  v_result := json_build_object(
    'success', true,
    'code', v_code,
    'expires_at', v_expires_at
  );

  RETURN v_result;
END;
$$;

-- Verify OTP code (called from backend)
CREATE OR REPLACE FUNCTION public.verify_otp_code(
  p_email TEXT,
  p_code TEXT,
  p_purpose TEXT
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_otp_record RECORD;
  v_result JSON;
BEGIN
  -- Find OTP record
  SELECT * INTO v_otp_record
  FROM public.otp_codes
  WHERE email = p_email 
    AND purpose = p_purpose
    AND NOT verified
    AND expires_at > NOW()
  ORDER BY created_at DESC
  LIMIT 1;

  -- Check if OTP exists
  IF NOT FOUND THEN
    RAISE EXCEPTION 'الرمز غير صحيح أو منتهي الصلاحية';
  END IF;

  -- Check attempts limit
  IF v_otp_record.attempts >= 3 THEN
    DELETE FROM public.otp_codes WHERE id = v_otp_record.id;
    RAISE EXCEPTION 'تم تجاوز عدد المحاولات. يرجى طلب رمز جديد';
  END IF;

  -- Check code
  IF v_otp_record.code != p_code THEN
    UPDATE public.otp_codes 
    SET attempts = attempts + 1 
    WHERE id = v_otp_record.id;
    RAISE EXCEPTION 'الرمز غير صحيح';
  END IF;

  -- Mark as verified
  UPDATE public.otp_codes 
  SET verified = true 
  WHERE id = v_otp_record.id;

  v_result := json_build_object(
    'success', true,
    'verified', true
  );

  RETURN v_result;
END;
$$;

-- ====================================================
-- SECURE RPC FUNCTIONS FOR SHARE LINKS
-- ====================================================

-- Get shared resource by token (anonymous access)
CREATE OR REPLACE FUNCTION public.get_shared_resource(
  p_token TEXT,
  p_password TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_link RECORD;
  v_resource JSON;
  v_resource_data JSONB;
BEGIN
  -- Find share link
  SELECT * INTO v_link
  FROM public.share_links
  WHERE token = p_token
    AND NOT revoked
    AND expires_at > NOW();

  IF NOT FOUND THEN
    RAISE EXCEPTION 'الرابط غير موجود أو منتهي الصلاحية';
  END IF;

  -- Check max views
  IF v_link.max_views IS NOT NULL AND v_link.current_views >= v_link.max_views THEN
    RAISE EXCEPTION 'تم الوصول للحد الأقصى من المشاهدات';
  END IF;

  -- Check password
  IF v_link.password_hash IS NOT NULL THEN
    IF p_password IS NULL THEN
      RAISE EXCEPTION 'كلمة المرور مطلوبة';
    END IF;
    IF crypt(p_password, v_link.password_hash) != v_link.password_hash THEN
      RAISE EXCEPTION 'كلمة المرور غير صحيحة';
    END IF;
  END IF;

  -- Increment view count
  UPDATE public.share_links 
  SET current_views = current_views + 1 
  WHERE id = v_link.id;

  -- Fetch resource based on type + verify ownership matches link creator
  CASE v_link.resource_type
    WHEN 'subject' THEN
      SELECT to_jsonb(s.*) INTO v_resource_data
      FROM public.subjects s
      WHERE s.id = v_link.resource_id 
        AND s.user_id = v_link.user_id  -- Security: verify ownership
        AND NOT s._deleted;
    
    WHEN 'note' THEN
      SELECT to_jsonb(n.*) INTO v_resource_data
      FROM public.notes n
      WHERE n.id = v_link.resource_id 
        AND n.user_id = v_link.user_id  -- Security: verify ownership
        AND NOT n._deleted;
    
    WHEN 'file' THEN
      SELECT to_jsonb(f.*) INTO v_resource_data
      FROM public.files f
      WHERE f.id = v_link.resource_id 
        AND f.user_id = v_link.user_id  -- Security: verify ownership
        AND NOT f._deleted;
  END CASE;

  IF v_resource_data IS NULL THEN
    RAISE EXCEPTION 'المصدر غير موجود أو غير مصرح بالوصول إليه';
  END IF;

  v_resource := json_build_object(
    'success', true,
    'resource_type', v_link.resource_type,
    'resource', v_resource_data,
    'shared_by', (SELECT full_name FROM public.user_profiles WHERE user_id = v_link.user_id)
  );

  RETURN v_resource;
END;
$$;

-- ====================================================
-- APPLY TRIGGERS
-- ====================================================

-- Modified timestamp triggers (for sync tables)
DROP TRIGGER IF EXISTS update_subjects_modified ON public.subjects;
CREATE TRIGGER update_subjects_modified
  BEFORE UPDATE ON public.subjects
  FOR EACH ROW
  EXECUTE FUNCTION update_modified_column();

DROP TRIGGER IF EXISTS update_notes_modified ON public.notes;
CREATE TRIGGER update_notes_modified
  BEFORE UPDATE ON public.notes
  FOR EACH ROW
  EXECUTE FUNCTION update_modified_column();

DROP TRIGGER IF EXISTS update_files_modified ON public.files;
CREATE TRIGGER update_files_modified
  BEFORE UPDATE ON public.files
  FOR EACH ROW
  EXECUTE FUNCTION update_modified_column();

DROP TRIGGER IF EXISTS update_tasks_modified ON public.tasks;
CREATE TRIGGER update_tasks_modified
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_modified_column();

-- Updated_at triggers (for non-sync tables)
DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON public.user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_stats_updated_at ON public.user_stats;
CREATE TRIGGER update_user_stats_updated_at
  BEFORE UPDATE ON public.user_stats
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_study_rooms_updated_at ON public.study_rooms;
CREATE TRIGGER update_study_rooms_updated_at
  BEFORE UPDATE ON public.study_rooms
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_study_goals_updated_at ON public.study_goals;
CREATE TRIGGER update_study_goals_updated_at
  BEFORE UPDATE ON public.study_goals
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_google_tokens_updated_at ON public.google_tokens;
CREATE TRIGGER update_google_tokens_updated_at
  BEFORE UPDATE ON public.google_tokens
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Immutable fields protection for share_links
DROP TRIGGER IF EXISTS prevent_share_link_changes ON public.share_links;
CREATE TRIGGER prevent_share_link_changes
  BEFORE UPDATE ON public.share_links
  FOR EACH ROW
  EXECUTE FUNCTION prevent_share_link_key_changes();

-- User creation trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ====================================================
-- ENABLE REALTIME FOR COLLABORATION
-- ====================================================

-- Enable Realtime for collaborative features
DO $$
BEGIN
  -- Add tables to realtime publication if not already added
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'room_messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.room_messages;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'room_members'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.room_members;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'tasks'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.tasks;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'notes'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notes;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'subjects'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.subjects;
  END IF;
END $$;

-- ====================================================
-- GRANT PERMISSIONS
-- ====================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- Specific RPC function permissions
GRANT EXECUTE ON FUNCTION public.create_otp_code TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_otp_code TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_shared_resource TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.clean_expired_otp_codes TO authenticated;
GRANT EXECUTE ON FUNCTION public.clean_expired_share_links TO authenticated;

-- ====================================================
-- SETUP COMPLETE!
-- ====================================================
