import { TaskItem } from "../task-item";

export default function TaskItemExample() {
  return (
    <div className="p-8 bg-background">
      <div className="max-w-2xl space-y-4">
        <TaskItem
          task={{
            id: "1",
            subjectId: "1",
            title: "حل تمارين الجبر",
            dueDate: new Date().toISOString(),
            completed: false,
            createdAt: new Date().toISOString(),
          }}
          subject={{
            id: "1",
            name: "الرياضيات",
            color: "#3b82f6",
          }}
          onToggle={(id, completed) => console.log("Toggle task:", id, completed)}
          onDelete={(id) => console.log("Delete task:", id)}
        />
        <TaskItem
          task={{
            id: "2",
            subjectId: "1",
            title: "قراءة الفصل الثالث",
            dueDate: new Date(Date.now() - 86400000).toISOString(),
            completed: false,
            createdAt: new Date().toISOString(),
          }}
          onToggle={(id, completed) => console.log("Toggle task:", id, completed)}
          onDelete={(id) => console.log("Delete task:", id)}
        />
      </div>
    </div>
  );
}
