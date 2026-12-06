import { useState } from "react";
import { CheckCircle2, ChevronDown, FlaskConical } from "lucide-react";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { cn } from "@/lib/utils";

export function CloudinaryStatus() {
  const [open, setOpen] = useState(false);

  if (isCloudinaryConfigured) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-jade/20 bg-jade-soft px-4 py-3 text-sm font-medium text-jade">
        <CheckCircle2 className="h-4 w-4 shrink-0" /> Connected to Cloudinary. New uploads are stored in your media library.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-persimmon/25 bg-persimmon-soft">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-medium"
      >
        <FlaskConical className="h-4 w-4 shrink-0 text-persimmon" />
        <span className="flex-1">Demo mode: uploads stay on this device. Add Cloudinary credentials to go live.</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="border-t border-persimmon/20 px-4 py-4 text-sm text-muted-foreground">
          <ol className="list-decimal space-y-1.5 pl-5">
            <li>In Cloudinary, open Settings → Upload and create an <strong className="text-foreground">unsigned</strong> upload preset.</li>
            <li>Copy your cloud name from the dashboard.</li>
            <li>Set these environment variables, then restart the dev server:</li>
          </ol>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-primary p-3 text-xs leading-relaxed text-primary-foreground">
{`VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your-unsigned-preset`}
          </pre>
        </div>
      )}
    </div>
  );
}
