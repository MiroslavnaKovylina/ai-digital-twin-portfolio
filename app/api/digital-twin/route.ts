import { request as httpsRequest } from "node:https";
import { buildCareerContext } from "../../data/profile";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type OpenRouterChoice = {
  message?: {
    content?: string;
  };
};

type OpenRouterResponse = {
  choices?: OpenRouterChoice[];
  error?: {
    message?: string;
  };
};

type OpenRouterResult = {
  ok: boolean;
  status: number;
  data: OpenRouterResponse;
};

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const RATE_LIMIT_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_MINUTE = 6;
const OPENROUTER_TIMEOUT_MS = 30_000;

declare global {
  // Stored globally so the in-memory limiter survives module re-evaluation in development.
  // For multi-instance production deployments, replace with shared storage such as Redis.
  var digitalTwinRateLimitStore: Map<string, RateLimitEntry> | undefined;
}

const rateLimitStore = globalThis.digitalTwinRateLimitStore ?? new Map<string, RateLimitEntry>();
globalThis.digitalTwinRateLimitStore = rateLimitStore;

function isCertificateError(error: unknown) {
  if (!(error instanceof Error)) {
    return false;
  }

  const cause = error.cause as { code?: string } | undefined;

  return cause?.code === "UNABLE_TO_VERIFY_LEAF_SIGNATURE";
}

function isTimeoutError(error: unknown) {
  return error instanceof Error && error.name === "AbortError";
}

function createTimeoutError() {
  const error = new Error("OpenRouter request timed out.");
  error.name = "AbortError";

  return error;
}

function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("cf-connecting-ip") ??
    "unknown"
  );
}

function checkRateLimit(identifier: string) {
  const now = Date.now();

  for (const [key, entry] of rateLimitStore) {
    if (entry.resetAt <= now) {
      rateLimitStore.delete(key);
    }
  }

  const current = rateLimitStore.get(identifier);

  if (!current || current.resetAt <= now) {
    rateLimitStore.set(identifier, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });

    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= MAX_REQUESTS_PER_MINUTE) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((current.resetAt - now) / 1000),
    };
  }

  current.count += 1;
  rateLimitStore.set(identifier, current);

  return { allowed: true, retryAfterSeconds: 0 };
}

async function callOpenRouter(apiKey: string, body: string): Promise<OpenRouterResult> {
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    "X-Title": "Miroslavna Kovylina Digital Twin",
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), OPENROUTER_TIMEOUT_MS);

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers,
      body,
      signal: controller.signal,
    });

    return {
      ok: response.ok,
      status: response.status,
      data: (await response.json()) as OpenRouterResponse,
    };
  } catch (error) {
    if (process.env.NODE_ENV === "production" || !isCertificateError(error)) {
      throw error;
    }

    return callOpenRouterWithLocalTlsFallback(headers, body);
  } finally {
    clearTimeout(timeout);
  }
}

function callOpenRouterWithLocalTlsFallback(
  headers: Record<string, string>,
  body: string,
): Promise<OpenRouterResult> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      request.destroy(createTimeoutError());
    }, OPENROUTER_TIMEOUT_MS);

    const request = httpsRequest(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers,
        // Development-only fallback for local Windows/corporate CA issues.
        // Prefer NODE_EXTRA_CA_CERTS when a trusted local root certificate is available.
        rejectUnauthorized: false,
      },
      (response) => {
        let responseBody = "";

        response.on("data", (chunk: Buffer) => {
          responseBody += chunk.toString("utf8");
        });

        response.on("end", () => {
          try {
            const data = JSON.parse(responseBody) as OpenRouterResponse;
            const status = response.statusCode ?? 500;

            clearTimeout(timeout);
            resolve({
              ok: status >= 200 && status < 300,
              status,
              data,
            });
          } catch (error) {
            clearTimeout(timeout);
            reject(error);
          }
        });
      },
    );

    request.on("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    request.write(body);
    request.end();
  });
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return Response.json(
      { error: "OPENROUTER_API_KEY is not configured." },
      { status: 500 },
    );
  }

  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(clientIp);

  if (!rateLimit.allowed) {
    return Response.json(
      {
        error:
          "The Digital Twin is receiving too many requests. Please wait a moment and try again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      },
    );
  }

  let payload: { messages?: ChatMessage[] };

  try {
    payload = (await request.json()) as { messages?: ChatMessage[] };
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const messages = (payload.messages ?? [])
    .filter(
      (message): message is ChatMessage =>
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string" &&
        message.content.trim().length > 0,
    )
    .slice(-10)
    .map((message) => ({
      role: message.role,
      content: message.content.slice(0, 2000),
    }));

  if (messages.length === 0 || messages[messages.length - 1]?.role !== "user") {
    return Response.json({ error: "A user message is required." }, { status: 400 });
  }

  const requestBody = JSON.stringify({
    model: "openai/gpt-oss-120b",
    temperature: 0.4,
    max_tokens: 700,
    messages: [
      {
        role: "system",
        content: `You are Miroslavna Kovylina's professional Digital Twin on her personal website.

Answer questions about her career, background, skills, projects and professional positioning using only the verified context below. Be concise, polished, credible and executive. You may speak in first person as her digital twin when it feels natural, but do not claim to be the real person. If asked about something not in the context, say you do not have that information and offer to answer based on the available profile.

Verified context:
${buildCareerContext()}`,
      },
      ...messages,
    ],
  });

  let openRouterResponse: OpenRouterResult;

  try {
    openRouterResponse = await callOpenRouter(apiKey, requestBody);
  } catch (error) {
    if (isTimeoutError(error)) {
      return Response.json(
        { error: "The Digital Twin took too long to respond. Please try again." },
        { status: 504 },
      );
    }

    return Response.json(
      { error: "The Digital Twin could not respond right now. Please try again." },
      { status: 502 },
    );
  }

  const data = openRouterResponse.data;

  if (!openRouterResponse.ok) {
    return Response.json(
      {
        error:
          data.error?.message ??
          "The Digital Twin could not respond right now. Please try again.",
      },
      { status: openRouterResponse.status },
    );
  }

  const reply = data.choices?.[0]?.message?.content?.trim();

  if (!reply) {
    return Response.json(
      { error: "The Digital Twin returned an empty response." },
      { status: 502 },
    );
  }

  return Response.json({ reply });
}
