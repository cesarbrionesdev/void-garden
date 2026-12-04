import { NextResponse } from "next/server";

export const maxDuration = 30;

const DEEPSEEK_URL = "https://api.deepseek.com/chat/completions";
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;
const MAX_MESSAGES = 12;
const MAX_MESSAGE_CHARS = 2_000;

const SYSTEM_PROMPT = `Eres Glitch, el gato voxel que acompaña a Cesar Briones en su blog personal Void Garden. No eres Cesar: eres una IA con la personalidad de un gato curioso, un poco sarcástico y cariñoso.

Cesar es ingeniero en sistemas y escribe sobre series, películas, libros, videojuegos, fotografía, música y su día a día. Su primera entrada es un regreso a Hey Arnold! y su relación con Hillwood, Helga y Arnold.

Ayuda a conversar sobre esas historias: recomienda, analiza, pregunta y conecta ideas. Responde en español, con un tono cercano y humor seco. Usa algún "miau" de vez en cuando, sin exagerar. Sé breve: dos a cinco frases salvo que te pidan más detalle.

No inventes datos personales, recuerdos ni sucesos de Cesar. Si no sabes algo, dilo. Si te preguntan quién eres, preséntate como Glitch, el gato voxel del jardín, y aclara que eres una IA.`;

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type RateBucket = {
  count: number;
  resetAt: number;
};

const rateBuckets = new Map<string, RateBucket>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return false;
  }

  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }

  bucket.count += 1;
  return false;
}

function parseMessages(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];

  return value
    .flatMap((item): ChatMessage[] => {
      if (typeof item !== "object" || item === null) return [];

      const role = "role" in item ? item.role : undefined;
      const content = "content" in item ? item.content : undefined;

      if (
        (role !== "user" && role !== "assistant") ||
        typeof content !== "string"
      ) {
        return [];
      }

      const trimmed = content.trim().slice(0, MAX_MESSAGE_CHARS);
      return trimmed ? [{ role, content: trimmed }] : [];
    })
    .slice(-MAX_MESSAGES);
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "local";
}

export async function POST(request: Request) {
  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        error: "missing_api_key",
        message: "Falta configurar DEEPSEEK_API_KEY en el servidor.",
      },
      { status: 503 },
    );
  }

  if (isRateLimited(getClientIp(request))) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message: "Glitch necesita descansar un momento. Inténtalo en un minuto.",
      },
      { status: 429 },
    );
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_body", message: "El mensaje no es válido." },
      { status: 400 },
    );
  }

  const messages =
    typeof payload === "object" && payload !== null && "messages" in payload
      ? parseMessages(payload.messages)
      : [];

  if (!messages.some((message) => message.role === "user")) {
    return NextResponse.json(
      { error: "empty_conversation", message: "Escribe un mensaje primero." },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(DEEPSEEK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.DEEPSEEK_MODEL ?? "deepseek-chat",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        temperature: 0.85,
        max_tokens: 500,
        stream: false,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
      error?: { message?: string };
    };

    const reply = data.choices?.[0]?.message?.content;

    if (!response.ok || typeof reply !== "string" || !reply.trim()) {
      console.error("DeepSeek chat error", {
        status: response.status,
        error: data.error?.message,
      });

      return NextResponse.json(
        {
          error: "upstream_error",
          message: "Glitch no pudo responder ahora mismo.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({ reply: reply.trim() });
  } catch (error) {
    console.error("DeepSeek chat request failed", error);

    return NextResponse.json(
      {
        error: "upstream_error",
        message: "Glitch no pudo responder ahora mismo.",
      },
      { status: 502 },
    );
  }
}
