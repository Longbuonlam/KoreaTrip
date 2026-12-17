import { useState } from "react";
import { CheckCircle2, ChevronDown, FlaskConical } from "lucide-react";
import { useCloudinaryConfigured } from "@/lib/cloudinary";
import { cn } from "@/lib/utils";

export function CloudinaryStatus() {
  const [open, setOpen] = useState(false);
  const configured = useCloudinaryConfigured();

  if (configured) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-mint/20 bg-mint-soft px-4 py-3 text-sm font-medium text-mint">
        <CheckCircle2 className="h-4 w-4 shrink-0" /> Connected to Cloudinary. New uploads are stored in your media library.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-primary/25 bg-blush">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-medium"
      >
        <FlaskConical className="h-4 w-4 shrink-0 text-primary" />
        <span className="flex-1">Demo mode: uploads stay on this device. Add Cloudinary credentials to go live.</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="border-t border-primary/20 px-4 py-4 text-sm text-muted-foreground">
          <ol className="list-decimal space-y-1.5 pl-5">
            <li>In Cloudinary, copy your <strong className="text-foreground">Cloud name</strong>, <strong className="text-foreground">API Key</strong>, and <strong className="text-foreground">API Secret</strong> from Programmable Media → Dashboard / Settings → API Keys.</li>
            <li>Set these server environment variables in <code className="text-foreground">.env</code> (keep your API Secret out of <code className="text-foreground">VITE_*</code> variables), then restart the dev server:</li>
          </ol>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-primary p-3 text-xs leading-relaxed text-primary-foreground">
{`CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret`}
          </pre>
        </div>
      )}
    </div>
  );
}
