function unauthorized() {
  return new Response("Unauthorized", { status: 401, headers: { "WWW-Authenticate": "Bearer" } });
}
export async function onRequestGet({ request, env }) {
  const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!env.ADMIN_PASSWORD || token !== env.ADMIN_PASSWORD) return unauthorized();

  const url = new URL(request.url);
  const category = url.searchParams.get("category");
  const search = (url.searchParams.get("q") || "").trim().slice(0, 120);
  let sql = "SELECT id, participant_name, college_name, roll_number, category, created_at FROM registrations WHERE 1=1";
  const args = [];
  if (["Painting", "Crafts", "Digital Art"].includes(category)) { sql += " AND category = ?"; args.push(category); }
  if (search) {
    sql += " AND (participant_name LIKE ? OR college_name LIKE ? OR roll_number LIKE ?)";
    args.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  sql += " ORDER BY created_at DESC";
  const { results } = await env.DB.prepare(sql).bind(...args).all();
  const counts = await env.DB.prepare(
    "SELECT category, COUNT(*) AS total FROM registrations GROUP BY category"
  ).all();
  return Response.json({ registrations: results, counts: counts.results });
}