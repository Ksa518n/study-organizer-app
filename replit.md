# Study Organization Dashboard (لوحة التنظيم الدراسية)

## Overview

A modern Arabic-language study organization web application for managing subjects, notes, files, and tasks. The application features a complete authentication system powered by Supabase, with support for email/password login, Google OAuth, magic links, and password recovery. The interface is fully RTL-compliant with Arabic localization and uses a clean, productivity-focused design inspired by Notion, Linear, and Todoist.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React** with TypeScript for type safety and component-based architecture
- **Vite** as the build tool and development server
- **Wouter** for lightweight client-side routing (no React Router dependency)
- **TanStack Query (React Query)** for server state management and data fetching

**UI Component System**
- **shadcn/ui** components built on Radix UI primitives
- **Tailwind CSS** for utility-first styling with custom design tokens
- **class-variance-authority** for component variant management
- Custom theme system with light/dark mode support via CSS variables
- RTL (right-to-left) layout throughout for Arabic language support

**Design System**
- Inspired by Notion (organization), Linear (productivity), and Todoist (task management)
- Fixed sidebar navigation (desktop) with collapsible mobile menu
- Consistent spacing using Tailwind units (2, 4, 6, 8, 12, 16)
- Typography: Inter for UI, JetBrains Mono for code/numbers
- Card-based layouts with hover elevate effects
- Arabic-first interface with date-fns locale support

**State Management Patterns**
- TanStack Query for asynchronous state (API calls, caching)
- React hooks (useState, useEffect) for local component state
- Context API for authentication state (AuthProvider)
- LocalStorage API wrapper for client-side data persistence (fallback when Supabase not configured)

### Backend Architecture

**Server Framework**
- **Express.js** server with TypeScript
- Custom Vite integration for HMR and development workflow
- API routes prefixed with `/api` (currently placeholder - app uses client-side storage)

**Storage Interface Design**
- Abstract `IStorage` interface defining CRUD operations
- `MemStorage` implementation for in-memory storage (server-side fallback)
- `localStorageAPI` implementation for browser storage (client-side)
- Designed to support future database integration without code changes

**Data Models** (defined in `shared/schema.ts`)
- **User Profile**: id, email, fullName, avatarUrl, createdAt
- **User Stats**: totalStudyTime, completedTasks, streaks, achievements
- **Achievements**: gamification with types (first_task, streaks, milestones)
- **Subjects**: id, userId, name, color, description
- **Notes**: id, userId, subjectId, title, content, createdAt
- **Files**: id, userId, subjectId, name, url, type (upload/link), createdAt
- **Tasks**: id, userId, subjectId, title, dueDate, completed, createdAt

All schemas use Zod for runtime validation with Arabic error messages.

### Authentication & Authorization

**Supabase Auth Integration**
- Email/password authentication with account creation
- Google OAuth provider support
- Magic link (passwordless) authentication
- Password reset with email verification flow
- Email confirmation requirement for new accounts
- Session management with automatic token refresh
- Row Level Security (RLS) ready for PostgreSQL backend

**Auth Flow**
- `AuthProvider` context manages global auth state
- `useAuth` hook provides user object and signOut function
- Protected routes wrapped in authentication check
- Redirects to login page for unauthenticated users
- Arabic error message mapping for all auth errors

**Configuration**
- Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- Graceful fallback to localStorage when Supabase not configured
- Warning message in console if auth not configured

### Database Design

**Planned Supabase PostgreSQL Schema** (documented in setup guides)
- 7 main tables with foreign key relationships
- Row Level Security policies for user data isolation
- Indexes on userId and subjectId for query performance
- Triggers for automatic timestamp updates
- Function for auto-creating user profiles on signup

**Current Implementation**
- Uses browser localStorage as persistence layer
- Structured to match future PostgreSQL schema
- UUID-style ID generation for consistency
- Cascade delete relationships (deleting subject deletes notes/files/tasks)

### Routing Structure

- `/` - Home dashboard with stats and quick actions
- `/subjects` - All subjects list with search
- `/subject/:id` - Subject details with tabs (notes, files, tasks)
- `/tasks` - All tasks with filtering and sorting
- `/files` - All files across subjects with search
- `/settings` - User profile and password management
- `/login` - Login with email/password, Google, magic link
- `/signup` - Account creation
- `/forgot-password` - Password reset request
- `/reset-password` - Set new password (from email link)
- `/email-confirmation` - Email verification handler

### File Organization

```
client/
  src/
    components/        # Reusable UI components
      ui/             # shadcn/ui components
      *.tsx           # Feature components (dialogs, cards, items)
    hooks/            # Custom React hooks (auth, mobile, toast)
    lib/              # Utilities (queryClient, storage, supabase, errors)
    pages/            # Route components
server/
  index.ts           # Express server entry
  routes.ts          # API route registration (placeholder)
  storage.ts         # Storage interface and MemStorage implementation
  vite.ts            # Vite development middleware
shared/
  schema.ts          # Zod schemas shared between client/server
```

## External Dependencies

### Third-Party Services

**Supabase** (Authentication & Database)
- Handles user authentication (email, OAuth, magic links)
- PostgreSQL database with Row Level Security
- Real-time subscriptions (planned)
- File storage buckets (planned for file uploads)
- Configuration: Project URL and anon key via environment variables

**Google OAuth** (via Supabase)
- Social login provider
- Configured in Supabase dashboard
- Automatic account creation on first login

### Key NPM Packages

**Core Framework**
- `react` (18.x) - UI library
- `vite` (latest) - Build tool
- `express` - Server framework
- `typescript` - Type safety

**UI & Styling**
- `tailwindcss` - Utility CSS
- `@radix-ui/*` - Unstyled accessible components (15+ packages)
- `lucide-react` - Icon library
- `class-variance-authority` - Component variants
- `embla-carousel-react` - Carousel on homepage

**Data & Forms**
- `@tanstack/react-query` - Server state management
- `react-hook-form` - Form handling
- `@hookform/resolvers` - Form validation
- `zod` - Schema validation
- `date-fns` - Date formatting with Arabic locale

**Authentication**
- `@supabase/supabase-js` - Supabase client
- `bcryptjs` - Password hashing (if needed server-side)

**Development**
- `@replit/*` packages for Replit integration
- `drizzle-kit` - Database migration tool (configured but not yet used)
- `@neondatabase/serverless` - PostgreSQL driver option

### Environment Configuration

Required for full functionality:
```
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
DATABASE_URL=postgresql://... (for future Drizzle migrations)
```

Application works in degraded mode (localStorage only) without Supabase configuration.