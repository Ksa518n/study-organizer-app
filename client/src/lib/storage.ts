import type { Subject, Note, File, Task, InsertSubject, InsertNote, InsertFile, InsertTask } from "@shared/schema";

const STORAGE_KEYS = {
  SUBJECTS: "study_dashboard_subjects",
  NOTES: "study_dashboard_notes",
  FILES: "study_dashboard_files",
  TASKS: "study_dashboard_tasks",
};

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export const localStorageAPI = {
  subjects: {
    getAll(): Subject[] {
      const data = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
      return data ? JSON.parse(data) : [];
    },
    getById(id: string): Subject | undefined {
      return this.getAll().find((s) => s.id === id);
    },
    create(subject: InsertSubject): Subject {
      const newSubject: Subject = { ...subject, id: generateId() };
      const subjects = this.getAll();
      subjects.push(newSubject);
      localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
      return newSubject;
    },
    update(id: string, subject: Partial<InsertSubject>): Subject | undefined {
      const subjects = this.getAll();
      const index = subjects.findIndex((s) => s.id === id);
      if (index === -1) return undefined;
      subjects[index] = { ...subjects[index], ...subject };
      localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
      return subjects[index];
    },
    delete(id: string): boolean {
      const subjects = this.getAll().filter((s) => s.id !== id);
      localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
      localStorageAPI.notes.deleteBySubject(id);
      localStorageAPI.files.deleteBySubject(id);
      localStorageAPI.tasks.deleteBySubject(id);
      return true;
    },
  },

  notes: {
    getAll(): Note[] {
      const data = localStorage.getItem(STORAGE_KEYS.NOTES);
      return data ? JSON.parse(data) : [];
    },
    getBySubject(subjectId: string): Note[] {
      return this.getAll().filter((n) => n.subjectId === subjectId);
    },
    create(note: InsertNote): Note {
      const newNote: Note = { 
        ...note, 
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      const notes = this.getAll();
      notes.push(newNote);
      localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
      return newNote;
    },
    delete(id: string): boolean {
      const notes = this.getAll().filter((n) => n.id !== id);
      localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
      return true;
    },
    deleteBySubject(subjectId: string): void {
      const notes = this.getAll().filter((n) => n.subjectId !== subjectId);
      localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
    },
  },

  files: {
    getAll(): File[] {
      const data = localStorage.getItem(STORAGE_KEYS.FILES);
      return data ? JSON.parse(data) : [];
    },
    getBySubject(subjectId: string): File[] {
      return this.getAll().filter((f) => f.subjectId === subjectId);
    },
    create(file: InsertFile): File {
      const newFile: File = { 
        ...file, 
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      const files = this.getAll();
      files.push(newFile);
      localStorage.setItem(STORAGE_KEYS.FILES, JSON.stringify(files));
      return newFile;
    },
    delete(id: string): boolean {
      const files = this.getAll().filter((f) => f.id !== id);
      localStorage.setItem(STORAGE_KEYS.FILES, JSON.stringify(files));
      return true;
    },
    deleteBySubject(subjectId: string): void {
      const files = this.getAll().filter((f) => f.subjectId !== subjectId);
      localStorage.setItem(STORAGE_KEYS.FILES, JSON.stringify(files));
    },
  },

  tasks: {
    getAll(): Task[] {
      const data = localStorage.getItem(STORAGE_KEYS.TASKS);
      return data ? JSON.parse(data) : [];
    },
    getBySubject(subjectId: string): Task[] {
      return this.getAll().filter((t) => t.subjectId === subjectId);
    },
    create(task: InsertTask): Task {
      const newTask: Task = { 
        ...task, 
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      const tasks = this.getAll();
      tasks.push(newTask);
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
      return newTask;
    },
    update(id: string, updates: Partial<Task>): Task | undefined {
      const tasks = this.getAll();
      const index = tasks.findIndex((t) => t.id === id);
      if (index === -1) return undefined;
      tasks[index] = { ...tasks[index], ...updates };
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
      return tasks[index];
    },
    delete(id: string): boolean {
      const tasks = this.getAll().filter((t) => t.id !== id);
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
      return true;
    },
    deleteBySubject(subjectId: string): void {
      const tasks = this.getAll().filter((t) => t.subjectId !== subjectId);
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    },
  },

  exportData() {
    return {
      subjects: this.subjects.getAll(),
      notes: this.notes.getAll(),
      files: this.files.getAll(),
      tasks: this.tasks.getAll(),
      exportedAt: new Date().toISOString(),
    };
  },

  importData(data: any) {
    if (data.subjects) localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(data.subjects));
    if (data.notes) localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(data.notes));
    if (data.files) localStorage.setItem(STORAGE_KEYS.FILES, JSON.stringify(data.files));
    if (data.tasks) localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(data.tasks));
  },

  clearAll() {
    localStorage.removeItem(STORAGE_KEYS.SUBJECTS);
    localStorage.removeItem(STORAGE_KEYS.NOTES);
    localStorage.removeItem(STORAGE_KEYS.FILES);
    localStorage.removeItem(STORAGE_KEYS.TASKS);
  },
};
