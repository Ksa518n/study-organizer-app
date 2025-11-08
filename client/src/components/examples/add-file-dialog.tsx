import { AddFileDialog } from "../add-file-dialog";

export default function AddFileDialogExample() {
  return (
    <div className="p-8 bg-background">
      <AddFileDialog
        subjectId="1"
        onAdd={(file) => console.log("Added file:", file)}
      />
    </div>
  );
}
