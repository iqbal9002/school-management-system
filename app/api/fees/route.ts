import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.DATABASE_URL!);
export async function GET() {
  try { const r = await sql`SELECT * FROM fees ORDER BY id DESC`; return Response.json(r); }
  catch (e: any) { return Response.json([], { status: 200 }); }
}
export async function POST(req: Request) {
  try {
    const b = await req.json();
    const ex = await sql`SELECT id FROM fees WHERE student_name=${b.student_name} AND month=${b.month} AND year=${b.year} LIMIT 1`;
    if (ex.length > 0) return Response.json({ ok: false, duplicate: true });
    await sql`INSERT INTO fees (student_name, class, month, year, total_fee, discount, fine, payable, paid_amount, due_amount, payment_method, date, status, remarks, receipt_no) VALUES (${b.student_name}, ${b.class}, ${b.month}, ${b.year}, ${b.total_fee}, ${b.discount}, ${b.fine}, ${b.payable}, ${b.paid_amount}, ${b.due_amount}, ${b.payment_method}, ${b.date}, ${b.status}, ${b.remarks}, ${b.receipt_no})`;
    return Response.json({ ok: true });
  } catch (e: any) { return Response.json({ ok: false, error: e.message }); }
}
export async function PUT(req: Request) {
  try {
    const b = await req.json();
    await sql`UPDATE fees SET student_name=${b.student_name}, class=${b.class}, month=${b.month}, year=${b.year}, total_fee=${b.total_fee}, discount=${b.discount}, fine=${b.fine}, payable=${b.payable}, paid_amount=${b.paid_amount}, due_amount=${b.due_amount}, payment_method=${b.payment_method}, date=${b.date}, status=${b.status}, remarks=${b.remarks}, receipt_no=${b.receipt_no} WHERE id=${b.id}`;
    return Response.json({ ok: true });
  } catch (e: any) { return Response.json({ ok: false, error: e.message }); }
}
export async function DELETE(req: Request) { const id = new URL(req.url).searchParams.get("id"); await sql`DELETE FROM fees WHERE id=${id}`; return Response.json({ ok: true }); }