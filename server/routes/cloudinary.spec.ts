import { createHash } from "node:crypto";
import type { Request, Response } from "express";
import { afterEach, describe, expect, it, vi } from "vitest";
import { handleCloudinarySignature, handleCloudinaryStatus, signCloudinaryParams } from "./cloudinary";

const ENV_KEYS = [
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
  "VITE_CLOUDINARY_CLOUD_NAME",
  "VITE_CLOUDINARY_UPLOAD_PRESET",
] as const;

const savedEnv: Record<string, string | undefined> = {};
for (const key of ENV_KEYS) savedEnv[key] = process.env[key];

function resetEnv() {
  for (const key of ENV_KEYS) delete process.env[key];
}

function mockResponse() {
  const res = {
    statusCode: 200,
    body: undefined as unknown,
    status(code: number) {
      res.statusCode = code;
      return res;
    },
    json(payload: unknown) {
      res.body = payload;
      return res;
    },
  };
  return res as unknown as Response & { statusCode: number; body: unknown };
}

afterEach(() => {
  vi.restoreAllMocks();
  for (const key of ENV_KEYS) {
    if (savedEnv[key] === undefined) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
});

describe("signCloudinaryParams", () => {
  it("sorts parameters alphabetically and appends the API secret before SHA-1 hashing", () => {
    const expected = createHash("sha1")
      .update("folder=seoulmate&timestamp=1717158000my_secret")
      .digest("hex");

    expect(signCloudinaryParams({ timestamp: 1717158000, folder: "seoulmate" }, "my_secret")).toBe(expected);
  });
});

describe("handleCloudinaryStatus", () => {
  it("reports unconfigured when cloud name is missing", () => {
    resetEnv();
    process.env.CLOUDINARY_API_KEY = "123";
    process.env.CLOUDINARY_API_SECRET = "secret";

    const res = mockResponse();
    handleCloudinaryStatus({} as Request, res, () => {});
    expect(res.body).toEqual({ configured: false, mode: "unconfigured" });
  });

  it("reports signed mode when server credentials and cloud name are present", () => {
    resetEnv();
    process.env.CLOUDINARY_CLOUD_NAME = "demo-cloud";
    process.env.CLOUDINARY_API_KEY = "123";
    process.env.CLOUDINARY_API_SECRET = "secret";

    const res = mockResponse();
    handleCloudinaryStatus({} as Request, res, () => {});
    expect(res.body).toEqual({ configured: true, mode: "signed", cloudName: "demo-cloud" });
  });

  it("reports unsigned mode when Vite preset variables are present", () => {
    resetEnv();
    process.env.VITE_CLOUDINARY_CLOUD_NAME = "demo-cloud";
    process.env.VITE_CLOUDINARY_UPLOAD_PRESET = "unsigned-preset";

    const res = mockResponse();
    handleCloudinaryStatus({} as Request, res, () => {});
    expect(res.body).toEqual({ configured: true, mode: "unsigned", cloudName: "demo-cloud" });
  });
});

describe("handleCloudinarySignature", () => {
  it("returns 503 when server Cloudinary config is incomplete", () => {
    resetEnv();
    process.env.CLOUDINARY_API_KEY = "123";
    process.env.CLOUDINARY_API_SECRET = "secret";

    const res = mockResponse();
    handleCloudinarySignature({} as Request, res, () => {});
    expect(res.statusCode).toBe(503);
    expect(res.body).toHaveProperty("error");
  });

  it("returns a valid signature payload without exposing the API secret", () => {
    resetEnv();
    process.env.CLOUDINARY_CLOUD_NAME = "demo-cloud";
    process.env.CLOUDINARY_API_KEY = "325416646544948";
    process.env.CLOUDINARY_API_SECRET = "super-secret";
    vi.spyOn(Date, "now").mockReturnValue(1717158000 * 1000);

    const res = mockResponse();
    handleCloudinarySignature({} as Request, res, () => {});

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({
      cloudName: "demo-cloud",
      apiKey: "325416646544948",
      timestamp: 1717158000,
      folder: "seoulmate",
      signature: signCloudinaryParams({ folder: "seoulmate", timestamp: 1717158000 }, "super-secret"),
    });
    expect(JSON.stringify(res.body)).not.toContain("super-secret");
  });
});
