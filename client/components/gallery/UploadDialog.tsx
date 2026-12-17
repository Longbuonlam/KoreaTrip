import { useEffect, useRef, useState, type DragEvent } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCloudinaryConfigured, uploadPhoto } from "@/lib/cloudinary";
import { useTrip } from "@/context/TripContext";
import { cn } from "@/lib/utils";

const MAX_MB = 10;

export function UploadDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { expenses, addPhoto, fmt } = useTrip();
  const cloudinaryConfigured = useCloudinaryConfigured();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [expenseId, setExpenseId] = useState("none");
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) return;
    setFile(null);
    setCaption("");
    setExpenseId("none");
    setProgress(0);
    setUploading(false);
    setError("");
  }, [open]);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (f?: File | null) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setError("Please choose an image file (JPG, PNG, WebP or HEIC).");
    if (f.size > MAX_MB * 1024 * 1024) return setError(`That photo is over ${MAX_MB} MB. Try a smaller one.`);
    setError("");
    setFile(f);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    pick(e.dataTransfer.files?.[0]);
  };

  const submit = async () => {
    if (!file) return;
    setUploading(true);
    try {
      const result = await uploadPhoto(file, setProgress);
      const saved = await addPhoto({
        url: result.url,
        source: result.source,
        caption: caption.trim(),
        expenseId: expenseId === "none" ? undefined : expenseId,
      });
      if (!saved) {
        setUploading(false);
        return;
      }
      if (result.fellBack) toast.warning("Cloudinary upload failed, saved on this device instead", { description: result.fellBack });
      else toast.success(result.source === "cloudinary" ? "Uploaded to Cloudinary" : "Photo added (demo mode)");
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !uploading && onOpenChange(o)}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl">Add a photo</DialogTitle>
          <DialogDescription>
            {cloudinaryConfigured ? "Your photo will be uploaded to Cloudinary." : "Demo mode: the photo is stored on this device only."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {preview ? (
            <div className="relative overflow-hidden rounded-xl bg-muted">
              <img src={preview} alt="Selected upload preview" className="max-h-64 w-full object-cover" />
              {!uploading && (
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  aria-label="Remove selected photo"
                  className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              {uploading && (
                <div className="absolute inset-x-0 bottom-0 bg-black/60 p-3 text-white backdrop-blur">
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/25">
                    <div className="h-full rounded-full bg-persimmon transition-all duration-200" style={{ width: `${progress}%` }} />
                  </div>
                  <p className="mt-1.5 text-xs font-medium">Uploading… {progress}%</p>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={cn(
                "flex w-full flex-col items-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
                dragging ? "border-persimmon bg-persimmon-soft" : "border-border bg-secondary/50 hover:border-persimmon/50 hover:bg-persimmon-soft/60",
              )}
            >
              <span className="grid h-12 w-12 place-items-center rounded-full bg-card text-persimmon shadow-soft"><ImagePlus className="h-6 w-6" /></span>
              <span className="mt-3 font-semibold">Drop a photo or click to browse</span>
              <span className="mt-1 text-xs text-muted-foreground">JPG, PNG, WebP up to {MAX_MB} MB</span>
            </button>
          )}
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
          {error && <p className="text-sm font-medium text-destructive">{error}</p>}

          <div className="space-y-1.5">
            <Label htmlFor="photo-caption">Caption <span className="font-normal text-muted-foreground">(optional)</span></Label>
            <Input id="photo-caption" value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="What's happening here?" maxLength={90} disabled={uploading} />
          </div>

          <div className="space-y-1.5">
            <Label>Link to an expense <span className="font-normal text-muted-foreground">(optional)</span></Label>
            <Select value={expenseId} onValueChange={setExpenseId} disabled={uploading}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent className="max-h-64">
                <SelectItem value="none">No linked expense</SelectItem>
                {expenses.map((e) => (
                  <SelectItem key={e.id} value={e.id}>{e.title} · {fmt(e.amount, e.currency)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button type="button" variant="ghost" disabled={uploading} onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={!file || uploading} className="rounded-full bg-persimmon px-6 text-persimmon-foreground hover:bg-persimmon/90">
            {uploading ? <><Loader2 className="h-4 w-4 animate-spin" /> Uploading</> : "Upload photo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
