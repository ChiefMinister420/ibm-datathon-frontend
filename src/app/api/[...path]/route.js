// Proxies /api/* to the backend and attaches x-api-key server-side.
import { auth } from "@/lib/auth";

const BACKEND = process.env.BACKEND_URL || "http://localhost:4000";

async function proxy(req, { params }) {
  const { path } = await params; // works on Next 14 and 15
  const { search } = new URL(req.url);
  const isReportCollection = path?.[0] === "reports";

  // Report creation is only allowed for signed-in users.
  if (req.method === "POST" && isReportCollection) {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) {
      return Response.json(
        { error: "unauthorized", message: "Sign in to create a report" },
        { status: 401 },
      );
    }
  }

  // Only admins may delete reports.
  if (req.method === "DELETE" && isReportCollection) {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) {
      return Response.json({ error: "unauthorized", message: "Sign in first" }, { status: 401 });
    }
    if (session.user?.role !== "admin") {
      return Response.json({ error: "forbidden", message: "Admins only" }, { status: 403 });
    }
  }

  const headers = { "content-type": req.headers.get("content-type") || "application/json" };
  if (process.env.API_KEY) headers["x-api-key"] = process.env.API_KEY;

  const hasBody = !["GET", "HEAD"].includes(req.method);
  try {
    const res = await fetch(`${BACKEND}/api/${path.join("/")}${search}`, {
      method: req.method,
      headers,
      body: hasBody ? await req.text() : undefined,
      cache: "no-store",
    });
    return new Response(res.body, {
      status: res.status,
      headers: { "content-type": res.headers.get("content-type") || "application/json" },
    });
  } catch {
    return Response.json(
      { error: "bad_gateway", message: "Backend is not reachable" },
      { status: 502 },
    );
  }
}

export { proxy as GET, proxy as POST, proxy as PATCH, proxy as DELETE };
