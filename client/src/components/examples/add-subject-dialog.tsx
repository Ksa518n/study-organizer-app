import { AddSubjectDialog } from "../add-subject-dialog";

export default function AddSubjectDialogExample() {
  return (
    <div className="p-8 bg-background">
      <AddSubjectDialog onAdd={(subject) => console.log("Added subject:", subject)} />
    </div>
  );
}
