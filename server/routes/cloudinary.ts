import { createHash } from "node:crypto";
import type { RequestHandler } from "express";
import type { CloudinarySignatureResponse, CloudinaryStatusResponse } from "@shared/api";

const DEFAULT_FOLDER = "seoulmate";

/** Computes a Cloudinary Upload API SHA-1 signature for sorted parameters. */
export function signCloudinaryParams(
  params: Record<string, string | number>,
  apiSecret: string,
): string {
  const stringToSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return createHash("sha1").update(`${stringToSign}${apiSecret}`).digest("hex");
}

function readCloudinaryEnv() {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME || "").trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();
  const uploadPreset = (process.env.VITE_CLOUDINARY_UPLOAD_PRESET || "").trim();
  return { cloudName, apiKey, apiSecret, uploadPreset };
}

export const handleCloudinaryStatus: RequestHandler = (_req, res) => {
  const { cloudName, apiKey, apiSecret, uploadPreset } = readCloudinaryEnv();

  let response: CloudinaryStatusResponse;
  if (cloudName && apiKey && apiSecret) {
    response = { configured: true, mode: "signed", cloudName };
  } else if (cloudName && uploadPreset) {
    response = { configured: true, mode: "unsigned", cloudName };
  } else {
    response = { configured: false, mode: "unconfigured" };
  }

  res.json(response);
};

export const handleCloudinarySignature: RequestHandler = (_req, res) => {
  const { cloudName, apiKey, apiSecret } = readCloudinaryEnv();
  if (!cloudName || !apiKey || !apiSecret) {
    res.status(503).json({
      error: "Cloudinary signed uploads require CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET on the server.",
    });
    return;
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signCloudinaryParams({ folder: DEFAULT_FOLDER, timestamp }, apiSecret);

  const response: CloudinarySignatureResponse = {
    cloudName,
    apiKey,
    timestamp,
    signature,
    folder: DEFAULT_FOLDER,
  };

  res.json(response);
};
