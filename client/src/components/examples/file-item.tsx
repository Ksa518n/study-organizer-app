import { FileItem } from "../file-item";

export default function FileItemExample() {
  return (
    <div className="p-8 bg-background">
      <div className="max-w-2xl space-y-4">
        <FileItem
          file={{
            id: "1",
            subjectId: "1",
            name: "ملخص الرياضيات.pdf",
            url: "#",
            type: "upload",
            createdAt: new Date().toISOString(),
          }}
          subject={{
            id: "1",
            name: "الرياضيات",
            color: "#3b82f6",
          }}
          onDelete={(id) => console.log("Delete file:", id)}
        />
        <FileItem
          file={{
            id: "2",
            subjectId: "1",
            name: "رابط الدرس على اليوتيوب",
            url: "https://youtube.com",
            type: "link",
            createdAt: new Date().toISOString(),
          }}
          onDelete={(id) => console.log("Delete file:", id)}
        />
      </div>
    </div>
  );
}
