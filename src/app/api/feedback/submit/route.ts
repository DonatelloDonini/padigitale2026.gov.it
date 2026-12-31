import { buildClient } from "@datocms/cma-client";
import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "redis";
import { z } from "zod/v4";

const redis = createClient({ url: process.env.REDIS_URL });
// Without a listener, a connection error would crash the process.
redis.on("error", (error) => console.error("Redis error", error));
await redis.connect();

// TODO: Muovere in env var?
const RATE_LIMIT = 20;
const WINDOW_SECONDS = 300; // 5 minuti

// Serve per validare i dati in POST che arrivano dal feedback
const FeedbackData = z.object({
  utile: z.boolean(),
  commento: z.string().max(500).optional(),
  link: z.string(),
});

function getIP(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  return xff ? xff.split(",")[0].trim() : "unknown";
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  // Next.js può usare l'hostname interno in nextUrl dietro un proxy.
  const host = request.headers.get("host");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (
    !host ||
    origin !== `${request.nextUrl.protocol}//${host}` ||
    (fetchSite !== null && fetchSite !== "same-origin")
  ) {
    return NextResponse.json({ message: "Invalid origin." }, { status: 403 });
  }

  const contentType = request.headers
    .get("content-type")
    ?.split(";", 1)[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json") {
    return NextResponse.json(
      { message: "Expected application/json." },
      { status: 415 },
    );
  }

  const apiToken = process.env.FEEDBACK_API_TOKEN;
  const schemaId = process.env.FEEDBACK_SCHEMA_ID;
  if (!apiToken || !schemaId) {
    throw new Error("FEEDBACK_API_TOKEN and FEEDBACK_SCHEMA_ID must be set.");
  }

  // START: Rate limit
  const ip = getIP(request);
  const key = `rate_limit:${ip}`;

  // SET NX EX creates the key with its expiry, INCR keeps it.
  const [, count, ttl] = await redis
    .multi()
    .set(key, 0, {
      condition: "NX",
      expiration: { type: "EX", value: WINDOW_SECONDS },
    })
    .incr(key)
    .ttl(key)
    .execTyped();
  const remaining = Math.max(RATE_LIMIT - count, 0);

  const headers = new Headers({
    "X-RateLimit-Limit": RATE_LIMIT.toString(),
    "X-RateLimit-Remaining": remaining.toString(),
    "X-RateLimit-Reset": (Math.floor(Date.now() / 1000) + ttl).toString(), // UNIX timestamp
  });

  if (count > RATE_LIMIT) {
    return NextResponse.json(
      { message: "Too many requests. Try again later." },
      { status: 429, headers },
    );
  }
  // END: Rate limit

  let data: z.infer<typeof FeedbackData>;

  try {
    data = FeedbackData.parse(await request.json());
  } catch {
    return NextResponse.json(
      { message: "Invalid feedback data." },
      { status: 400, headers },
    );
  }

  // Logica per salvare il feedback in DatoCMS usando la content management API.
  const client = buildClient({ apiToken });

  try {
    await client.items.create({
      item_type: {
        type: "item_type",
        id: schemaId,
      },
      utile: data.utile,
      commento: data.commento,
      link: data.link,
    });
  } catch (e) {
    console.error(e);

    return NextResponse.json(
      {
        message: "Error saving feedback.",
      },
      { status: 500, headers },
    );
  }

  return NextResponse.json(
    {
      message: "Feedback saved.",
    },
    {
      headers,
    },
  );
}
