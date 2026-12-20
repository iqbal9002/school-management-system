import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.DATABASE_URL!);
export async function GET() { const r = await sql`SELECT * FROM online_classes ORDER BY id DESC`; return Response.json(r); }
export async function POST(req: Request) { const b = await req.json(); await sql`INSERT INTO online_classes (title, class, link, time) VALUES (${b.title}, ${b.class}, ${b.link}, ${b.time})`; return Response.json({ ok: true }); }
export async function DELETE(req: Request) { const id = new URL(req.url).searchParams.get("id"); await sql`DELETE FROM online_classes WHERE id = ${id}`; return Response.json({ ok: true }); }