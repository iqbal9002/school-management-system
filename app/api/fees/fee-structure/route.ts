import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.DATABASE_URL!);
export async function GET() { const r = await sql`SELECT * FROM fee_structure ORDER BY id DESC`; return Response.json(r); }
export async function POST(req: Request) {
  const b = await req.json();
  const ex = await sql`SELECT id FROM fee_structure WHERE class=${b.class} LIMIT 1`;
  if (ex.length > 0) { await sql`UPDATE fee_structure SET tuition=${b.tuition}, exam=${b.exam}, transport=${b.transport}, other=${b.other}, total=${b.total} WHERE id=${ex[0].id}`; return Response.json({ ok: true }); }
  await sql`INSERT INTO fee_structure (class, tuition, exam, transport, other, total) VALUES (${b.class}, ${b.tuition}, ${b.exam}, ${b.transport}, ${b.other}, ${b.total})`;
  return Response.json({ ok: true });
}
export async function DELETE(req: Request) { const id = new URL(req.url).searchParams.get("id"); await sql`DELETE FROM fee_structure WHERE id=${id}`; return Response.json({ ok: true }); }