import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FileItem } from "@/components/file-item";
import { localStorageAPI } from "@/lib/storage";
import type { File, Subject } from "@shared/schema";

export default function FilesPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setFiles(localStorageAPI.files.getAll());
    setSubjects(localStorageAPI.subjects.getAll());
  };

  const handleDeleteFile = (id: string) => {
    localStorageAPI.files.delete(id);
    loadData();
  };

  const filteredFiles = files.filter((file) =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold" data-testid="text-page-title">جميع الملفات</h1>

      <div className="relative max-w-md">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="ابحث عن ملف..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pr-10"
          data-testid="input-search"
        />
      </div>

      {filteredFiles.length === 0 ? (
        <p className="text-center text-muted-foreground py-8" data-testid="text-no-files">
          {searchQuery ? "لا توجد نتائج للبحث" : "لا توجد ملفات بعد"}
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredFiles.map((file) => {
            const subject = subjects.find((s) => s.id === file.subjectId);
            return (
              <FileItem
                key={file.id}
                file={file}
                subject={subject}
                onDelete={handleDeleteFile}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
