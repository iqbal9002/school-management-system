import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.DATABASE_URL!);
export async function GET() { const r = await sql`SELECT * FROM attendance ORDER BY id DESC`; return Response.json(r); }
export async function POST(req: Request) {
  const b = await req.json();
  const name = b.student_name || b.name;
  // Check - Agar aaj ki hazri pehle se hai to UPDATE karo, naya INSERT mat karo
  const existing = await sql`SELECT id FROM attendance WHERE student_name = ${name} AND date = ${b.date} LIMIT 1`;
  if (existing.length > 0) {
    await sql`UPDATE attendance SET status=${b.status}, method=${b.method}, photo_url=${b.photo_url}, thumb_verified=${b.thumb_verified}, time=${b.time}, class=${b.class} WHERE id=${existing[0].id}`;
    return Response.json({ ok: true, updated: true });
  }
  await sql`INSERT INTO attendance (student_name, class, date, status, method, photo_url, thumb_verified, time) VALUES (${name}, ${b.class}, ${b.date}, ${b.status}, ${b.method}, ${b.photo_url}, ${b.thumb_verified}, ${b.time})`;
  return Response.json({ ok: true });
}
export async function DELETE(req: Request) { const id = new URL(req.url).searchParams.get("id"); await sql`DELETE FROM attendance WHERE id=${id}`; return Response.json({ ok: true }); }