const allowed = new Set(["Painting", "Crafts", "Digital Art"]);
const clean = (v, max = 120) => String(v ?? "").trim().replace(/\s+/g, " ").slice(0, max);

export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  const name = clean(body.name);
  const college = clean(body.college);
  const roll = clean(body.roll);
  const category = clean(body.category, 30);

  if (!name || !college || !roll || !allowed.has(category)) {
    return Response.json({ error: "Please complete all fields and choose a valid category." }, { status: 400 });
  }
  if ([name, college, roll].some(v => v.length < 2)) {
    return Response.json({ error: "Please enter valid details in every field." }, { status: 400 });
  }

  try {
    await env.DB.prepare(
      "INSERT INTO registrations (participant_name, college_name, roll_number, category) VALUES (?, ?, ?, ?)"
    ).bind(name, college, roll, category).run();
    return Response.json({ ok: true });
  } catch (e) {
    if (String(e).includes("UNIQUE")) {
      return Response.json({ error: "This roll number is already registered in this category." }, { status: 409 });
    }
    return Response.json({ error: "Registration could not be saved. Please try again." }, { status: 500 });
  }
}