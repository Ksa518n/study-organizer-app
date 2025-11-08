import { AddNoteDialog } from "../add-note-dialog";

export default function AddNoteDialogExample() {
  return (
    <div className="p-8 bg-background">
      <AddNoteDialog
        subjectId="1"
        onAdd={(note) => console.log("Added note:", note)}
      />
    </div>
  );
}
