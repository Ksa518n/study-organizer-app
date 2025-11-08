import { SubjectCard } from "../subject-card";

export default function SubjectCardExample() {
  return (
    <div className="p-8 bg-background">
      <div className="max-w-sm">
        <SubjectCard
          subject={{
            id: "1",
            name: "الرياضيات",
            color: "#3b82f6",
            description: "دراسة الجبر والهندسة",
          }}
          notesCount={12}
          filesCount={5}
          tasksCount={3}
          onView={(id) => console.log("View subject:", id)}
        />
      </div>
    </div>
  );
}
