import { useState } from "react";
import { format, parseISO } from "date-fns";
import { Camera, Cloud, HardDrive, ImagePlus, Link2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CloudinaryStatus } from "@/components/gallery/CloudinaryStatus";
import { UploadDialog } from "@/components/gallery/UploadDialog";
import { optimizeImageUrl } from "@/lib/cloudinary";
import { CATEGORY_MAP } from "@/lib/categories";
import type { Photo } from "@/lib/sample-data";
import { useTrip } from "@/context/TripContext";

function LinkedExpense({ photo, light = false }: { photo: Photo; light?: boolean }) {
  const { expenses, fmt } = useTrip();
  const linked = expenses.find((e) => e.id === photo.expenseId);
  if (!linked) return null;
  const Icon = CATEGORY_MAP[linked.category].icon;
  return (
    <span
      className={
        light
          ? "inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-xs font-medium text-white backdrop-blur"
          : "inline-flex max-w-full items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium"
      }
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span className="truncate">{linked.title}</span>
      <span className="shrink-0 opacity-80">· {fmt(linked.amount, linked.currency)}</span>
    </span>
  );
}

export default function Gallery() {
  const { photos, deletePhoto } = useTrip();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [active, setActive] = useState<Photo | null>(null);

  const remove = async (photo: Photo) => {
    const ok = await deletePhoto(photo.id);
    if (!ok) return;
    setActive(null);
    toast(`Removed “${photo.caption || "photo"}”`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-primary"><Camera className="h-4 w-4" /> Photo gallery</p>
          <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">Moments from Korea</h1>
          <p className="mt-2 max-w-xl text-muted-foreground">{photos.length} photo{photos.length === 1 ? "" : "s"}. Tie a picture to an expense and the price travels with the memory.</p>
        </div>
        <Button onClick={() => setUploadOpen(true)} className="rounded-full bg-primary px-5 text-primary-foreground shadow-soft hover:bg-primary/90">
          <ImagePlus className="h-4 w-4" /> Upload photo
        </Button>
      </div>

      <div className="mt-6"><CloudinaryStatus /></div>

      {photos.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-border bg-card/60 px-6 py-20 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-3xl bg-secondary text-muted-foreground"><Camera className="h-7 w-7" /></span>
          <p className="mt-4 font-display text-xl font-bold">Your gallery is empty</p>
          <p className="mt-1 text-sm text-muted-foreground">Upload your first travel photo to start the collection.</p>
          <Button className="mt-5 rounded-full" onClick={() => setUploadOpen(true)}><ImagePlus className="h-4 w-4" /> Upload photo</Button>
        </div>
      ) : (
        <div className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3">
          {photos.map((p, i) => (
            <figure
              key={p.id}
              style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}
              className="group mb-4 animate-fade-up break-inside-avoid overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <button type="button" onClick={() => setActive(p)} className="relative block w-full overflow-hidden bg-muted" aria-label={`Open ${p.caption || "photo"}`}>
                <img
                  src={optimizeImageUrl(p.url)}
                  alt={p.caption || "Travel photo"}
                  loading="lazy"
                  className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 text-[11px] font-medium text-white backdrop-blur">
                  {p.source === "cloudinary" ? <Cloud className="h-3 w-3" /> : <HardDrive className="h-3 w-3" />}
                  {p.source === "cloudinary" ? "Cloudinary" : p.source === "local" ? "On device" : "Sample"}
                </span>
              </button>
              <figcaption className="space-y-2 p-4">
                <p className="font-semibold leading-snug">{p.caption || "Untitled moment"}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <LinkedExpense photo={p} />
                  <span className="text-xs text-muted-foreground">{format(parseISO(p.createdAt), "MMM d, yyyy")}</span>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      <UploadDialog open={uploadOpen} onOpenChange={setUploadOpen} />

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-3xl gap-0 overflow-hidden rounded-3xl p-0">
          {active && (
            <>
              <img src={optimizeImageUrl(active.url, 1600)} alt={active.caption || "Travel photo"} className="max-h-[70vh] w-full bg-black object-contain" />
              <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div className="min-w-0">
                  <DialogTitle className="text-xl">{active.caption || "Untitled moment"}</DialogTitle>
                  <DialogDescription className="mt-1 flex flex-wrap items-center gap-2">
                    {format(parseISO(active.createdAt), "MMMM d, yyyy")}
                    {active.expenseId && <Link2 className="h-3.5 w-3.5" />}
                    <LinkedExpense photo={active} />
                  </DialogDescription>
                </div>
                <Button variant="outline" size="sm" className="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => remove(active)}>
                  <Trash2 className="h-4 w-4" /> Delete
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
