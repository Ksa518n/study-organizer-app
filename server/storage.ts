import { type Subject, type Note, type File, type Task, type InsertSubject, type InsertNote, type InsertFile, type InsertTask } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getSubjects(userId: string): Promise<Subject[]>;
  getSubject(id: string, userId: string): Promise<Subject | undefined>;
  createSubject(subject: InsertSubject, userId: string): Promise<Subject>;
  updateSubject(id: string, subject: Partial<InsertSubject>, userId: string): Promise<Subject | undefined>;
  deleteSubject(id: string, userId: string): Promise<boolean>;

  getNotes(subjectId: string, userId: string): Promise<Note[]>;
  createNote(note: InsertNote, subjectId: string, userId: string): Promise<Note>;
  deleteNote(id: string, userId: string): Promise<boolean>;

  getFiles(subjectId: string, userId: string): Promise<File[]>;
  createFile(file: InsertFile, subjectId: string, userId: string): Promise<File>;
  deleteFile(id: string, userId: string): Promise<boolean>;

  getTasks(userId: string): Promise<Task[]>;
  getTasksBySubject(subjectId: string, userId: string): Promise<Task[]>;
  createTask(task: InsertTask, subjectId: string, userId: string): Promise<Task>;
  updateTask(id: string, task: Partial<InsertTask>, userId: string): Promise<Task | undefined>;
  deleteTask(id: string, userId: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private subjects: Map<string, Subject> = new Map();
  private notes: Map<string, Note> = new Map();
  private files: Map<string, File> = new Map();
  private tasks: Map<string, Task> = new Map();

  async getSubjects(userId: string): Promise<Subject[]> {
    return Array.from(this.subjects.values()).filter(s => s.userId === userId);
  }

  async getSubject(id: string, userId: string): Promise<Subject | undefined> {
    const subject = this.subjects.get(id);
    return subject?.userId === userId ? subject : undefined;
  }

  async createSubject(subject: InsertSubject, userId: string): Promise<Subject> {
    const id = randomUUID();
    const newSubject: Subject = { ...subject, id, userId };
    this.subjects.set(id, newSubject);
    return newSubject;
  }

  async updateSubject(id: string, subject: Partial<InsertSubject>, userId: string): Promise<Subject | undefined> {
    const existing = this.subjects.get(id);
    if (!existing || existing.userId !== userId) return undefined;
    const updated = { ...existing, ...subject };
    this.subjects.set(id, updated);
    return updated;
  }

  async deleteSubject(id: string, userId: string): Promise<boolean> {
    const subject = this.subjects.get(id);
    if (!subject || subject.userId !== userId) return false;
    this.subjects.delete(id);
    return true;
  }

  async getNotes(subjectId: string, userId: string): Promise<Note[]> {
    return Array.from(this.notes.values()).filter(n => n.subjectId === subjectId && n.userId === userId);
  }

  async createNote(note: InsertNote, subjectId: string, userId: string): Promise<Note> {
    const id = randomUUID();
    const newNote: Note = { ...note, id, subjectId, userId, createdAt: new Date().toISOString() };
    this.notes.set(id, newNote);
    return newNote;
  }

  async deleteNote(id: string, userId: string): Promise<boolean> {
    const note = this.notes.get(id);
    if (!note || note.userId !== userId) return false;
    this.notes.delete(id);
    return true;
  }

  async getFiles(subjectId: string, userId: string): Promise<File[]> {
    return Array.from(this.files.values()).filter(f => f.subjectId === subjectId && f.userId === userId);
  }

  async createFile(file: InsertFile, subjectId: string, userId: string): Promise<File> {
    const id = randomUUID();
    const newFile: File = { ...file, id, subjectId, userId, createdAt: new Date().toISOString() };
    this.files.set(id, newFile);
    return newFile;
  }

  async deleteFile(id: string, userId: string): Promise<boolean> {
    const file = this.files.get(id);
    if (!file || file.userId !== userId) return false;
    this.files.delete(id);
    return true;
  }

  async getTasks(userId: string): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter(t => t.userId === userId);
  }

  async getTasksBySubject(subjectId: string, userId: string): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter(t => t.subjectId === subjectId && t.userId === userId);
  }

  async createTask(task: InsertTask, subjectId: string, userId: string): Promise<Task> {
    const id = randomUUID();
    const newTask: Task = { ...task, id, subjectId, userId, createdAt: new Date().toISOString() };
    this.tasks.set(id, newTask);
    return newTask;
  }

  async updateTask(id: string, task: Partial<InsertTask>, userId: string): Promise<Task | undefined> {
    const existing = this.tasks.get(id);
    if (!existing || existing.userId !== userId) return undefined;
    const updated = { ...existing, ...task };
    this.tasks.set(id, updated);
    return updated;
  }

  async deleteTask(id: string, userId: string): Promise<boolean> {
    const task = this.tasks.get(id);
    if (!task || task.userId !== userId) return false;
    this.tasks.delete(id);
    return true;
  }
}

export const storage = new MemStorage();
