import type { ServiceError } from "../types";
export class ImageServiceError extends Error {
  constructor(public readonly detail: ServiceError) {
    super(detail.message);
    this.name = "ImageServiceError";
  }
}
