import { Download, Trash2, Link as LinkIcon, File } from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { File as FileType, Subject } from "@shared/schema";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

interface FileItemProps {
  file: FileType;
  subject?: Subject;
  onDelete: (id: string) => void;
}

export function FileItem({ file, subject, onDelete }: FileItemProps) {
  const handleDownload = () => {
    if (file.type === "link") {
      window.open(file.url, "_blank");
    } else {
      const link = document.createElement("a");
      link.href = file.url;
      link.download = file.name;
      link.click();
    }
  };

  return (
    <Card data-testid={`card-file-${file.id}`}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="p-2 rounded-md bg-muted">
            {file.type === "link" ? (
              <LinkIcon className="w-5 h-5" />
            ) : (
              <File className="w-5 h-5" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold truncate" data-testid={`text-file-name-${file.id}`}>
              {file.name}
            </h4>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <p className="text-xs text-muted-foreground">
                {format(new Date(file.createdAt), "d MMMM yyyy", { locale: ar })}
              </p>
              {subject && (
                <Badge variant="outline" className="gap-1.5 text-xs">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: subject.color }}
                  />
                  {subject.name}
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDownload}
            data-testid={`button-download-file-${file.id}`}
          >
            <Download className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(file.id)}
            data-testid={`button-delete-file-${file.id}`}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
    </Card>
  );
}
