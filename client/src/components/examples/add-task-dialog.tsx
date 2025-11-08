import { AddTaskDialog } from "../add-task-dialog";

export default function AddTaskDialogExample() {
  return (
    <div className="p-8 bg-background">
      <AddTaskDialog
        subjectId="1"
        onAdd={(task) => console.log("Added task:", task)}
      />
    </div>
  );
}
