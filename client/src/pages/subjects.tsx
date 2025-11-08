import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SubjectCard } from "@/components/subject-card";
import { AddSubjectDialog } from "@/components/add-subject-dialog";
import { localStorageAPI } from "@/lib/storage";
import type { Subject } from "@shared/schema";

export default function SubjectsPage() {
  const [, setLocation] = useLocation();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadSubjects();
  }, []);

  const loadSubjects = () => {
    setSubjects(localStorageAPI.subjects.getAll());
  };

  const handleAddSubject = (subject: any) => {
    localStorageAPI.subjects.create(subject);
    loadSubjects();
  };

  const filteredSubjects = subjects.filter((subject) =>
    subject.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="text-3xl font-bold" data-testid="text-page-title">المواد الدراسية</h1>
        <AddSubjectDialog onAdd={handleAddSubject} />
      </div>

      <div className="relative max-w-md">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="ابحث عن مادة..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pr-10"
          data-testid="input-search"
        />
      </div>

      {filteredSubjects.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground" data-testid="text-empty">
            {searchQuery ? "لا توجد نتائج للبحث" : "لا توجد مواد دراسية بعد"}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredSubjects.map((subject) => {
            const notes = localStorageAPI.notes.getBySubject(subject.id);
            const files = localStorageAPI.files.getBySubject(subject.id);
            const tasks = localStorageAPI.tasks.getBySubject(subject.id);

            return (
              <SubjectCard
                key={subject.id}
                subject={subject}
                notesCount={notes.length}
                filesCount={files.length}
                tasksCount={tasks.length}
                onView={(id) => setLocation(`/subject/${id}`)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
