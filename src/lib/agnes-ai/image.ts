/**
 * High-level Agnes AI image generation for CrossAI Design.
 *
 * Orchestrates:
 *   1. Build AI prompt from template + product description
 *   2. Call Agnes AI API (text-to-image or image-to-image)
 *   3. Return base64 image data for the caller to store
 */

import { generateImage, type ImageGenerationParams } from "./client";

export interface GenerateImageRequest {
  /** AI prompt for generation */
  prompt: string;
  /** Product image as base64 data URL for image-to-image (optional) */
  image?: string;
  /** Output size hint */
  size?: string;
  /** Style tag */
  style?: string;
}

export interface GenerateImageResult {
  /** Base64 data URL of the generated image */
  dataUrl: string;
  /** The prompt actually used */
  prompt: string;
  /** Size used */
  size: string;
}

export async function generateProductImage(
  req: GenerateImageRequest,
): Promise<GenerateImageResult> {
  const params: ImageGenerationParams = {
    prompt: buildPrompt(req),
    returnBase64: true,
    size: req.size,
  };

  if (req.image) {
    params.image = req.image;
    params.prompt = buildImageToImagePrompt(req);
  }

  const result = await generateImage(params);

  // Agnes AI returns images as base64 when return_base64 is set
  const dataUrl = extractBase64(result);
  if (!dataUrl) {
    throw new Error("Agnes AI did not return image data. Check API response.");
  }

  return {
    dataUrl,
    prompt: params.prompt,
    size: params.size || "1024x1024",
  };
}

// ---------------------------------------------------------------------------
// Prompt building
// ---------------------------------------------------------------------------

function buildPrompt(req: GenerateImageRequest): string {
  const styleSuffix = req.style ? `, style: ${req.style}` : "";
  return `${req.prompt}${styleSuffix}, professional product photography, high quality, 8k, detailed lighting`;
}

function buildImageToImagePrompt(req: GenerateImageRequest): string {
  const styleSuffix = req.style ? `, style: ${req.style}` : "";
  return `Replace the background of this product with ${req.prompt}, keep the product intact${styleSuffix}, professional photography, high quality`;
}

// ---------------------------------------------------------------------------
// Response parsing
// ---------------------------------------------------------------------------

function extractBase64(response: Record<string, unknown>): string {
  // Try data array first (OpenAI-compatible format)
  const data = response.data as Array<{ b64_json?: string; url?: string }> | undefined;
  if (data?.[0]) {
    if (data[0].b64_json) {
      return `data:image/png;base64,${data[0].b64_json}`;
    }
    if (data[0].url) {
      return data[0].url;
    }
  }

  // Try top-level b64_json
  if (typeof response.b64_json === "string") {
    return `data:image/png;base64,${response.b64_json}`;
  }

  // Try top-level url
  if (typeof response.url === "string") {
    return response.url;
  }

  // Try output/output_url as fallback
  if (typeof response.output_url === "string") {
    return response.output_url;
  }

  return "";
}
