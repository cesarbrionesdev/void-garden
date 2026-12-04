import { NextResponse } from "next/server";
import { z } from "zod";

const RESEND_URL = "https://api.resend.com/emails";
const RATE_LIMIT_WINDOW_MS = 10 * 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;

const CONTACT_TO = process.env.CONTACT_TO_EMAIL ?? "caesarbriones43@gmail.com";
const CONTACT_FROM =
  process.env.CONTACT_FROM_EMAIL ?? "Void Garden <onboarding@resend.dev>";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  message: z.string().trim().min(20).max(4_000),
  // Honeypot: los humanos no lo ven y lo dejan vacío. No lo validamos aquí
  // para poder responder "ok" en silencio cuando viene relleno.
  website: z.string().max(1_000).optional(),
});

type RateBucket = { count: number; resetAt: number };

const rateBuckets = new Map<string, RateBucket>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) return true;

  bucket.count += 1;
  return false;
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "local";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        error: "missing_api_key",
        message:
          "El formulario todavía no está conectado. Escríbeme directo por correo.",
      },
      { status: 503 },
    );
  }

  if (isRateLimited(getClientIp(request))) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message: "Demasiados mensajes seguidos. Inténtalo en unos minutos.",
      },
      { status: 429 },
    );
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_body", message: "No se pudo leer el mensaje." },
      { status: 400 },
    );
  }

  const parsed = contactSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "invalid_input",
        message:
          "Revisa el nombre, el correo y el mensaje (mínimo 20 caracteres).",
      },
      { status: 400 },
    );
  }

  const { name, email, message, website } = parsed.data;

  // Bot: respondemos como si todo hubiera ido bien y no enviamos nada.
  if (website) {
    return NextResponse.json({ ok: true });
  }

  const subject = `Contacto Void Garden — ${name}`;
  const text = `Nombre: ${name}\nCorreo: ${email}\n\n${message}`;
  const html = `
    <h2 style="font-family:Georgia,serif">Nuevo mensaje desde Void Garden</h2>
    <p><strong>Nombre:</strong> ${escapeHtml(name)}<br />
    <strong>Correo:</strong> ${escapeHtml(email)}</p>
    <hr />
    <p style="white-space:pre-line">${escapeHtml(message)}</p>
  `.trim();

  try {
    const response = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: [CONTACT_TO],
        reply_to: email,
        subject,
        text,
        html,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("Resend contact error", {
        status: response.status,
        detail: detail.slice(0, 500),
      });

      return NextResponse.json(
        {
          error: "upstream_error",
          message:
            "No se pudo enviar el mensaje. Prueba otra vez o escríbeme directo.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Resend contact request failed", error);

    return NextResponse.json(
      {
        error: "upstream_error",
        message:
          "No se pudo enviar el mensaje. Prueba otra vez o escríbeme directo.",
      },
      { status: 502 },
    );
  }
}
