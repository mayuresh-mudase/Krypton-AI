import { NextResponse } from "next/server";

/**
 * Safely parses a JSON request body and returns a clean 400 response
 * on malformed JSON rather than throwing a 500 server error.
 */
export async function readJsonBody<T>(
  request: Request
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  try {
    const data = (await request.json()) as T;
    if (!data || typeof data !== "object") {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Request body must be a valid JSON object." },
          { status: 400 }
        ),
      };
    }
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Malformed JSON request payload." },
        { status: 400 }
      ),
    };
  }
}
