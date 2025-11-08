# Design Guidelines: Study Organization Dashboard

## Design Approach

**Selected Approach:** Design System + Reference-Based Hybrid
- Primary inspiration: **Notion** (organization), **Linear** (productivity focus), **Todoist** (task management)
- Rationale: Utility-focused productivity tool requiring clean, information-dense interface with standard patterns
- Principles: Clarity, efficiency, visual hierarchy, minimal distraction

## Layout & Structure

**Sidebar Navigation (Desktop)**
- Fixed left sidebar (w-64) containing:
  - App logo/title at top
  - Navigation links (Home, Subjects, Tasks, Files, Settings)
  - Active state indicator for current route
  - Subject quick-access list with count badges
- Main content area (remaining width, max-w-7xl, mx-auto, px-8)
- Mobile: Collapsible hamburger menu, full-width content

**Spacing System**
- Use Tailwind units: **2, 4, 6, 8, 12, 16** for consistent rhythm
- Section padding: py-8 to py-12
- Card padding: p-6
- Element spacing: gap-4 to gap-6 in grids
- Container spacing: px-4 (mobile) to px-8 (desktop)

## Typography Hierarchy

**Font Families** (Google Fonts CDN)
- Interface: Inter (weights: 400, 500, 600, 700)
- Code/Numbers: JetBrains Mono (weight: 400) for dates/stats

**Type Scale**
- Page titles: text-3xl font-bold
- Section headers: text-xl font-semibold
- Card titles: text-lg font-medium
- Body text: text-base font-normal
- Meta/counts: text-sm font-medium
- Labels: text-xs font-medium uppercase tracking-wide

## Component Library

### Cards (Subjects, Notes, Files, Tasks)
- Rounded corners: rounded-lg
- Padding: p-6
- Border: border with subtle shadow
- Hover state: subtle lift effect (shadow transition)
- Structure: Header with title + meta, body content, footer with actions

### Subject Cards (Grid)
- Desktop: grid-cols-3, gap-6
- Tablet: grid-cols-2
- Mobile: grid-cols-1
- Include: Subject name, color indicator (dot or border-l-4), counts (notes/files/tasks), "View Details" button

### Tabs (Subject Details Page)
- Horizontal tab bar: flex gap-8, border-b
- Active tab: border-b-2, font-semibold
- Inactive tabs: opacity-70, hover effect
- Tab content: pt-8

### Lists (Notes, Tasks)
- Vertical stack: space-y-4
- List items: p-4, rounded-md, border
- Checkbox for tasks (custom styled)
- Due date badges with urgency indicators
- Quick actions: edit, delete icons (right-aligned)

### Forms (Add/Edit Dialogs)
- Modal overlay: backdrop blur
- Form container: max-w-md, rounded-lg, p-8
- Input fields: full-width, h-12, rounded-md, border, px-4
- Textarea: min-h-32
- Buttons: primary (solid), secondary (outline)

### Buttons
- Primary: px-6 py-3 rounded-md font-medium
- Icon buttons: p-2 rounded-md (for actions)
- Add buttons: "+ Add" prefix with icon

### Stats Display (Home Page)
- 3-column grid on desktop (grid-cols-3)
- Stat cards: text-center, py-8
- Large number: text-4xl font-bold
- Label below: text-sm opacity-70

### File Upload Area
- Dashed border, rounded-lg, p-12
- Center-aligned icon + text
- Drag-and-drop indicator
- File list below upload area

### Empty States
- Centered icon + heading + description
- CTA button below
- Use for empty subjects/notes/tasks lists

## Icons

**Icon Library:** Heroicons (CDN)
- Use outline style for most UI elements
- Solid style for filled states (checkboxes, active items)
- Size: 20px (w-5 h-5) standard, 24px (w-6 h-6) for prominent elements

**Key Icons:**
- Home, BookOpen (subjects), CheckCircle (tasks), DocumentText (files), Cog (settings)
- Plus, Trash, Pencil, Download, Upload, Search

## Page-Specific Layouts

**Home Dashboard**
- Welcome header with user greeting
- Stats grid (3 columns): Total Subjects, Pending Tasks, Total Files
- Quick actions section: "Add Subject", "View All Tasks"
- Recent activity list (last 5 items across all entities)

**Subjects List**
- Page header: "My Subjects" + "Add Subject" button (right-aligned)
- Search bar (max-w-md)
- Subjects grid (responsive columns)

**Subject Details**
- Page header: Subject name with color indicator + Edit/Delete buttons
- Tab navigation: Notes, Files, Tasks
- "Add" button for current tab (sticky or floating)
- Content area with filtered list/grid

**All Tasks Page**
- Filter bar: Date, Subject dropdown, Status (All/Pending/Complete)
- Grouped task list by due date or subject
- Overdue tasks highlighted at top

**All Files Page**
- Search bar + filter by subject
- Grid layout (2-3 columns) with file cards
- File preview icon, name, subject label, date, download/delete actions

**Settings Page**
- Simple vertical list layout
- Sections: Export Data, Import Data, Reset All Data
- Action buttons with confirmation dialogs

## Navigation Patterns

- Breadcrumbs for nested pages (Subjects > Subject Name)
- Back buttons where appropriate
- Active state highlighting in sidebar
- Mobile: Bottom sheet or slide-out menu

## Responsive Behavior

- Desktop (lg): Sidebar + content area
- Tablet (md): Collapsible sidebar, adjusted grids
- Mobile (base): Hamburger menu, single-column layouts, bottom navigation optional

## Interactions (Minimal)

- Hover states on cards/buttons (subtle shadow/opacity changes)
- Smooth transitions for tab switching (fade)
- Modal animations: fade in overlay, slide up content
- No elaborate scroll animations or parallax

This design creates a clean, efficient workspace for study organization with clear information hierarchy and intuitive navigation patterns.