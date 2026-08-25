const IMAGE_HOST = "https://gallery.techno.cdn.a2ys.dev";
const PREFIXES = [
  { prefix: "special/", isSpecial: true },
  { prefix: "general/", isSpecial: false },
];

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/gallery") {
      if (request.method === "OPTIONS") {
        return new Response(null, { headers: CORS_HEADERS });
      }
      return handleGallery(env);
    }

    return new Response("GALLERY API is running", {
      headers: { "Content-Type": "text/plain" },
    });
  },
};

async function handleGallery(env) {
  const images = [];

  for (const { prefix, isSpecial } of PREFIXES) {
    let cursor;
    do {
      const listed = await env.GALLERY_BUCKET.list({ prefix, cursor, limit: 1000 });
      for (const obj of listed.objects) {
        if (obj.key === prefix) continue;
        images.push({
          url: `${IMAGE_HOST}/${obj.key}`,
          isSpecial,
        });
      }
      cursor = listed.truncated ? listed.cursor : undefined;
    } while (cursor);
  }

  return new Response(JSON.stringify({ images }), {
    headers: {
      "Content-Type": "application/json",
      ...CORS_HEADERS,
    },
  });
}
