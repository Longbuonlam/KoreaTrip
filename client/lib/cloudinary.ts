import { useEffect, useState } from "react";
import type { CloudinarySignatureResponse, CloudinaryStatusResponse } from "@shared/api";

const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined;
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined;

export const isCloudinaryConfigured = Boolean(cloudName && uploadPreset);

let statusPromise: Promise<CloudinaryStatusResponse> | null = null;

/** Fetches whether Cloudinary uploads are available (unsigned via Vite env or signed via server). */
export function getCloudinaryStatus(): Promise<CloudinaryStatusResponse> {
  if (isCloudinaryConfigured) {
    return Promise.resolve({ configured: true, mode: "unsigned", cloudName });
  }
  if (!statusPromise) {
    statusPromise = fetch("/api/cloudinary/status")
      .then(async (res) => {
        if (!res.ok) return { configured: false, mode: "unconfigured" } as CloudinaryStatusResponse;
        return (await res.json()) as CloudinaryStatusResponse;
      })
      .catch(() => ({ configured: false, mode: "unconfigured" }) as CloudinaryStatusResponse);
  }
  return statusPromise;
}

/** Subscribes to client or server-backed Cloudinary configuration status. */
export function useCloudinaryConfigured(): boolean {
  const [configured, setConfigured] = useState(isCloudinaryConfigured);

  useEffect(() => {
    if (isCloudinaryConfigured) return;
    let active = true;
    void getCloudinaryStatus().then((status) => {
      if (active) setConfigured(status.configured);
    });
    return () => {
      active = false;
    };
  }, []);

  return configured;
}

export interface UploadResult {
  url: string;
  source: "cloudinary" | "local";
}

/** Inserts delivery transformations (auto format/quality, max width) into a Cloudinary URL. */
export function optimizeImageUrl(url: string, width = 900): string {
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
}

function postFormDataToCloudinary(
  targetCloudName: string,
  body: FormData,
  onProgress: (pct: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${targetCloudName}/image/upload`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 95));
    };
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) {
          onProgress(100);
          resolve(data.secure_url as string);
        } else {
          reject(new Error(data?.error?.message ?? "Cloudinary rejected the upload"));
        }
      } catch {
        reject(new Error("Unexpected response from Cloudinary"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error while contacting Cloudinary"));
    xhr.send(body);
  });
}

function uploadUnsigned(file: File, onProgress: (pct: number) => void): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", uploadPreset!);
  body.append("folder", "seoulmate");
  return postFormDataToCloudinary(cloudName!, body, onProgress);
}

async function uploadSigned(file: File, onProgress: (pct: number) => void): Promise<string> {
  const res = await fetch("/api/cloudinary/signature", { method: "POST" });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((payload as { error?: string }).error ?? "Failed to get Cloudinary upload signature");
  }

  const sig = payload as CloudinarySignatureResponse;
  const body = new FormData();
  body.append("file", file);
  body.append("api_key", sig.apiKey);
  body.append("timestamp", String(sig.timestamp));
  body.append("folder", sig.folder);
  body.append("signature", sig.signature);
  return postFormDataToCloudinary(sig.cloudName, body, onProgress);
}

function readAsResizedDataUrl(file: File, maxSize = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("That file doesn't look like an image"));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

async function simulateUpload(file: File, onProgress: (pct: number) => void): Promise<string> {
  const dataUrl = await readAsResizedDataUrl(file);
  for (const pct of [20, 45, 70, 90, 100]) {
    await new Promise((r) => setTimeout(r, 180));
    onProgress(pct);
  }
  return dataUrl;
}

export async function uploadPhoto(
  file: File,
  onProgress: (pct: number) => void,
): Promise<UploadResult & { fellBack?: string }> {
  const status = await getCloudinaryStatus();
  if (status.configured) {
    try {
      const url =
        status.mode === "unsigned"
          ? await uploadUnsigned(file, onProgress)
          : await uploadSigned(file, onProgress);
      return { url, source: "cloudinary" };
    } catch (err) {
      onProgress(0);
      const url = await simulateUpload(file, onProgress);
      return { url, source: "local", fellBack: err instanceof Error ? err.message : "Upload failed" };
    }
  }
  return { url: await simulateUpload(file, onProgress), source: "local" };
}
