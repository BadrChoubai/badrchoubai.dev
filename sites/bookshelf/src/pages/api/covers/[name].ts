import type { APIRoute } from "astro";
import { getSecret } from "astro:env/server";

export const prerender = false;

const contentTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

function contentTypeFor(name: string): string | undefined {
  const extension = name.slice(name.lastIndexOf(".")).toLowerCase();
  return contentTypes[extension];
}

function hasControlCharacter(value: string): boolean {
  return Array.from(value).some((character) => {
    const code = character.charCodeAt(0);
    return code < 32 || code === 127;
  });
}

function validName(name: string): boolean {
  return (
    name.length > 0 &&
    name.length <= 255 &&
    name !== "." &&
    name !== ".." &&
    !name.includes("/") &&
    !name.includes("\\") &&
    !hasControlCharacter(name) &&
    contentTypeFor(name) !== undefined
  );
}

function errorResponse(status: number, message: string): Response {
  return new Response(message, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

export const GET: APIRoute = async ({ params, request }) => {
  const name = params.name ?? "";
  const contentType = contentTypeFor(name);
  if (!validName(name) || !contentType) {
    return errorResponse(400, "Invalid cover filename");
  }

  const apiUrl = getSecret("API_URL") ?? "https://bookshelf-api-t03qxg.fly.dev";
  const token = getSecret("API_TOKEN");
  if (!token) {
    return errorResponse(503, "Cover storage is unavailable");
  }

  let upstream: Response;
  try {
    upstream = await fetch(
      `${apiUrl.replace(/\/+$/, "")}/api/v1/covers/${encodeURIComponent(name)}`,
      {
        headers: {
          Accept: contentType,
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
        signal: request.signal,
      },
    );
  } catch {
    return errorResponse(502, "Cover storage is unavailable");
  }

  if (!upstream.ok) {
    await upstream.body?.cancel();
    return errorResponse(
      upstream.status === 404 ? 404 : 502,
      upstream.status === 404
        ? "Cover not found"
        : "Cover storage is unavailable",
    );
  }

  const upstreamType = upstream.headers.get("content-type")?.split(";", 1)[0];
  if (!upstream.body || upstreamType !== contentType) {
    await upstream.body?.cancel();
    return errorResponse(502, "Cover storage returned an invalid response");
  }

  return new Response(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
};
