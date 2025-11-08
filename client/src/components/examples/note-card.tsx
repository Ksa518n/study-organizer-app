import { NoteCard } from "../note-card";

export default function NoteCardExample() {
  return (
    <div className="p-8 bg-background">
      <div className="max-w-2xl">
        <NoteCard
          note={{
            id: "1",
            subjectId: "1",
            title: "المعادلات التربيعية",
            content: "المعادلة التربيعية هي معادلة من الشكل ax² + bx + c = 0\nحيث a ≠ 0",
            createdAt: new Date().toISOString(),
          }}
          onDelete={(id) => console.log("Delete note:", id)}
        />
      </div>
    </div>
  );
}
