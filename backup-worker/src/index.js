const OBJECT_KEY = "freellmapi/sqlite-backup.enc";
const MAX_UPLOAD_BYTES = 64 * 1024 * 1024;

function json(message, status) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function authorized(request, token) {
  if (!token) return false;
  const supplied = request.headers.get("authorization") || "";
  return supplied === `Bearer ${token}`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/backup") {
      return new Response("Not found", { status: 404 });
    }

    if (!env.DB_BACKUPS || !env.BACKUP_TOKEN) {
      return json("Backup storage is not configured", 503);
    }

    if (!authorized(request, env.BACKUP_TOKEN)) {
      return json("Unauthorized", 401);
    }

    if (request.method === "GET") {
      const object = await env.DB_BACKUPS.get(OBJECT_KEY);
      if (!object) return new Response(null, { status: 404 });

      return new Response(object.body, {
        headers: {
          "content-type": "application/octet-stream",
          "cache-control": "no-store",
          "etag": object.httpEtag,
        },
      });
    }

    if (request.method === "PUT") {
      const length = Number(request.headers.get("content-length") || 0);
      if (length > MAX_UPLOAD_BYTES) {
        return json("Backup exceeds the 64 MiB limit", 413);
      }

      if (!request.body) return json("Missing backup body", 400);

      await env.DB_BACKUPS.put(OBJECT_KEY, request.body, {
        httpMetadata: {
          contentType: "application/octet-stream",
          cacheControl: "no-store",
        },
      });

      return new Response(null, { status: 204 });
    }

    return new Response("Method not allowed", {
      status: 405,
      headers: { allow: "GET, PUT" },
    });
  },
};
