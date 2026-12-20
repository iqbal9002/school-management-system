import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.DATABASE_URL!);
export async function GET() { const r = await sql`SELECT * FROM transport ORDER BY id DESC`; return Response.json(r); }
export async function POST(req: Request) { const b = await req.json(); await sql`INSERT INTO transport (bus_no, route, driver_name) VALUES (${b.bus_no}, ${b.route}, ${b.driver_name})`; return Response.json({ ok: true }); }
export async function DELETE(req: Request) { const id = new URL(req.url).searchParams.get("id"); await sql`DELETE FROM transport WHERE id = ${id}`; return Response.json({ ok: true }); }