import { lookup, LookupError } from "@/lib/link-lookup";

/**
 * GET /api/lookup?url=<a song or film link>
 * Returns what that service publicly shares about the link, for the Studio's
 * "Start from a link" box. Only fixed service addresses are ever contacted.
 */
export async function GET(request: Request) {
  const url = new URL(request.url).searchParams.get("url") ?? "";
  const headers = { "cache-control": "no-store", "x-content-type-options": "nosniff" };
  try {
    const result = await lookup(url);
    return Response.json({ ok: true, result }, { headers });
  } catch (error) {
    const known = error instanceof LookupError;
    return Response.json(
      { ok: false, error: known ? error.message : "Couldn’t read that link. Fill the details in yourself." },
      { status: known ? error.status : 500, headers },
    );
  }
}
