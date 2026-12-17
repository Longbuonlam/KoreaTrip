import type { IncomingMessage, ServerResponse } from "node:http";
import { createServer } from "../server/index.js";

const app = createServer();

/** Restores the original `/api/...` path when Vercel rewrites `/api/(.*)` to `/api?__path=...`. */
export function normalizeApiUrl(rawUrl: string | undefined): string {
  const url = new URL(rawUrl ?? "/", "http://localhost");
  const rewrittenPath = url.searchParams.get("__path");
  if (rewrittenPath !== null) {
    url.searchParams.delete("__path");
    const qs = url.searchParams.toString();
    return `/api/${rewrittenPath}${qs ? `?${qs}` : ""}`;
  }
  return rawUrl ?? "/";
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  req.url = normalizeApiUrl(req.url);
  return app(req, res);
}
