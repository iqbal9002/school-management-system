import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.DATABASE_URL!);

export async function GET() {
  try {
    const r = await sql`SELECT * FROM hostel ORDER BY id DESC`;
    return Response.json(r);
  } catch { return Response.json([]); }
}

export async function POST(req: Request) {
  try {
    const b = await req.json();
    await sql`INSERT INTO hostel (room_no, type, capacity, occupied, fee, status) VALUES (${b.room_no}, ${b.type}, ${b.capacity}, ${b.occupied}, ${b.fee}, ${b.status})`;
    return Response.json({ ok: true });
  } catch (e: any) { return Response.json({ ok: false, error: e.message }); }
}

export async function PUT(req: Request) {
  try {
    const b = await req.json();
    await sql`UPDATE hostel SET room_no=${b.room_no}, type=${b.type}, capacity=${b.capacity}, occupied=${b.occupied}, fee=${b.fee}, status=${b.status} WHERE id=${b.id}`;
    return Response.json({ ok: true });
  } catch (e: any) { return Response.json({ ok: false, error: e.message }); }
}

export async function DELETE(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  await sql`DELETE FROM hostel WHERE id=${id}`;
  return Response.json({ ok: true });
}