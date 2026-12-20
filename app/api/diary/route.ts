import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.DATABASE_URL!);
export async function GET() { const r = await sql`SELECT * FROM diary ORDER BY id DESC`; return Response.json(r); }
export async function POST(req: Request) { const b = await req.json(); await sql`INSERT INTO diary (class, subject, task, date) VALUES (${b.class}, ${b.subject}, ${b.task}, ${b.date})`; return Response.json({ ok: true }); }
export async function DELETE(req: Request) { const id = new URL(req.url).searchParams.get("id"); await sql`DELETE FROM diary WHERE id = ${id}`; return Response.json({ ok: true }); }