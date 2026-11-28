export type OutputFormat = "image/jpeg" | "image/webp" | "image/png";
export interface ResizeSettings {
  mode: "original" | "custom";
  width: number | null;
  height: number | null;
  keepAspectRatio: boolean;
  allowUpscale: boolean;
}
export interface CompressionSettings {
  format: OutputFormat;
  quality: number;
  resize: ResizeSettings;
  backgroundColor: string;
  metadata: "remove" | "preserve";
}
export interface Capabilities {
  inputFormats: OutputFormat[];
  outputFormats: OutputFormat[];
  maxFiles: number;
  maxFileBytes: number;
  maxPixels: number;
  maxOutputDimension: number;
  retentionSeconds: number;
  supportsMetadataRetention: boolean;
}
export interface ImageInfo {
  width: number;
  height: number;
  format: OutputFormat;
}
export type JobStatus =
  | "ready"
  | "uploading"
  | "queued"
  | "processing"
  | "completed"
  | "failed"
  | "canceled"
  | "expired"
  | "deleted";
export interface ServiceError {
  code: string;
  message: string;
  retryAt?: number;
}
export interface JobResult {
  jobId: string;
  url: string;
  name: string;
  bytes: number;
  width: number;
  height: number;
  format: OutputFormat;
  expiresAt: number;
  metadata: "remove" | "preserve";
}
export interface QueueItem {
  id: string;
  file: File;
  preview: string;
  info: ImageInfo;
  status: JobStatus;
  progress: number | null;
  attempt: number;
  settings?: CompressionSettings;
  result?: JobResult;
  error?: ServiceError;
}
export type JobUpdate = {
  status: "uploading" | "queued" | "processing";
  progress: number | null;
};
export type PreviewScenario =
  | "normal"
  | "slow"
  | "mixed-failure"
  | "upload-failure"
  | "rate-limited"
  | "unavailable"
  | "capabilities-failure"
  | "expired"
  | "larger-output";
export interface ImageService {
  getCapabilities(signal: AbortSignal): Promise<Capabilities>;
  process(
    file: File,
    settings: CompressionSettings,
    options: {
      requestId: string;
      attempt: number;
      index: number;
      signal: AbortSignal;
      onUpdate: (update: JobUpdate) => void;
    },
  ): Promise<JobResult>;
  deleteJob(jobId: string): Promise<void>;
  dispose(): void;
}
