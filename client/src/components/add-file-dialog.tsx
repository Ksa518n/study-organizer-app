import { useState } from "react";
import { Plus, Upload, Link as LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { InsertFile } from "@shared/schema";

interface AddFileDialogProps {
  subjectId: string;
  onAdd: (file: InsertFile) => void;
}

export function AddFileDialog({ subjectId, onAdd }: AddFileDialogProps) {
  const [open, setOpen] = useState(false);
  const [linkName, setLinkName] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkName.trim() || !linkUrl.trim()) return;

    onAdd({
      subjectId,
      name: linkName.trim(),
      url: linkUrl.trim(),
      type: "link",
    });

    setLinkName("");
    setLinkUrl("");
    setOpen(false);
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      onAdd({
        subjectId,
        name: uploadFile.name,
        url: reader.result as string,
        type: "upload",
      });

      setUploadFile(null);
      setOpen(false);
    };
    reader.readAsDataURL(uploadFile);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-add-file">
          <Plus className="w-4 h-4 ml-2" />
          إضافة ملف
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]" dir="rtl">
        <DialogHeader>
          <DialogTitle>إضافة ملف</DialogTitle>
          <DialogDescription>
            قم برفع ملف أو إضافة رابط خارجي
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="upload" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upload" data-testid="tab-upload">
              <Upload className="w-4 h-4 ml-2" />
              رفع ملف
            </TabsTrigger>
            <TabsTrigger value="link" data-testid="tab-link">
              <LinkIcon className="w-4 h-4 ml-2" />
              إضافة رابط
            </TabsTrigger>
          </TabsList>
          <TabsContent value="upload">
            <form onSubmit={handleUploadSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="file">اختر ملف</Label>
                  <Input
                    id="file"
                    type="file"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                    data-testid="input-file-upload"
                  />
                  {uploadFile && (
                    <p className="text-sm text-muted-foreground">
                      الملف: {uploadFile.name}
                    </p>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={!uploadFile} data-testid="button-submit-upload">
                  رفع
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>
          <TabsContent value="link">
            <form onSubmit={handleLinkSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="linkName">اسم الملف</Label>
                  <Input
                    id="linkName"
                    value={linkName}
                    onChange={(e) => setLinkName(e.target.value)}
                    placeholder="مثال: شرح الدرس"
                    data-testid="input-link-name"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="linkUrl">الرابط</Label>
                  <Input
                    id="linkUrl"
                    type="url"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://example.com"
                    data-testid="input-link-url"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={!linkName.trim() || !linkUrl.trim()} data-testid="button-submit-link">
                  إضافة
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
