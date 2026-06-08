/**
 * Agnes AI API client
 *
 * Base URL : process.env.AGNES_AI_BASE_URL
 * Key      : process.env.AGNES_AI_API_KEY
 *
 * Usage:
 *   const res = await callAgnes("/images/generations", payload);
 */

const BASE_URL = process.env.AGNES_AI_BASE_URL || "https://apihub.agnes-ai.com/v1";
const API_KEY = process.env.AGNES_AI_API_KEY || "";

export class APIError extends Error {
  constructor(
    message: string,
    public status: number,
    public body: unknown,
  ) {
    super(message);
    this.name = "APIError";
  }
}

async function agnesFetch(path: string, body: Record<string, unknown>) {
  const url = `${BASE_URL}${path}`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    // AI image generation can take up to 60s
    signal: AbortSignal.timeout(120_000),
  });

  const bodyText = await res.text();

  if (!res.ok) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(bodyText);
    } catch {
      parsed = bodyText;
    }
    throw new APIError(
      `Agnes AI API error (${res.status}): ${bodyText}`,
      res.status,
      parsed,
    );
  }

  try {
    return JSON.parse(bodyText) as Record<string, unknown>;
  } catch {
    return { raw: bodyText };
  }
}

// ---------------------------------------------------------------------------
// Public helpers
// ---------------------------------------------------------------------------

export interface ImageGenerationParams {
  prompt: string;
  model?: string;
  size?: string;
  returnBase64?: boolean;
  image?: string; // base64 data URL for image-to-image
}

export async function generateImage(params: ImageGenerationParams) {
  const payload: Record<string, unknown> = {
    model: params.model || "agnes-image-2.1-flash",
    prompt: params.prompt,
    size: params.size || "1024x1024",
  };

  if (params.returnBase64) {
    payload.return_base64 = true;
  }

  if (params.image) {
    payload.extra_body = {
      image: [params.image] as string[],
      response_format: "url",
    };
  }

  return agnesFetch("/images/generations", payload);
}

export interface ChatParams {
  messages: Array<{ role: string; content: string }>;
  model?: string;
}

export async function chat(params: ChatParams) {
  const result = await agnesFetch("/chat/completions", {
    model: params.model || "agnes-2.0-flash",
    messages: params.messages,
  });

  const choices = result.choices as Array<{ message: { content: string } }> | undefined;
  if (!choices?.[0]?.message?.content) {
    throw new APIError("Agnes AI returned no content in chat response", 500, result);
  }

  return choices[0].message.content;
}
