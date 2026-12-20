import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.DATABASE_URL!);
export async function GET() { try { const r = await sql`SELECT * FROM exams ORDER BY id DESC`; return Response.json(r); } catch { return Response.json([]); } }
export async function POST(req: Request) {
  try {
    const b = await req.json();
    const ex = await sql`SELECT id FROM exams WHERE student_name=${b.student_name} AND exam_type=${b.exam_type} AND subject=${b.subject} LIMIT 1`;
    if (ex.length > 0) return Response.json({ ok: false, duplicate: true });
    await sql`INSERT INTO exams (student_name, class, roll_no, exam_type, subject, total_marks, obtained_marks, percentage, grade, status, date, remarks) VALUES (${b.student_name}, ${b.class}, ${b.roll_no}, ${b.exam_type}, ${b.subject}, ${b.total_marks}, ${b.obtained_marks}, ${b.percentage}, ${b.grade}, ${b.status}, ${b.date}, ${b.remarks})`;
    return Response.json({ ok: true });
  } catch (e: any) { return Response.json({ ok: false, error: e.message }); }
}
export async function PUT(req: Request) {
  try {
    const b = await req.json();
    await sql`UPDATE exams SET student_name=${b.student_name}, class=${b.class}, roll_no=${b.roll_no}, exam_type=${b.exam_type}, subject=${b.subject}, total_marks=${b.total_marks}, obtained_marks=${b.obtained_marks}, percentage=${b.percentage}, grade=${b.grade}, status=${b.status}, date=${b.date}, remarks=${b.remarks} WHERE id=${b.id}`;
    return Response.json({ ok: true });
  } catch (e: any) { return Response.json({ ok: false, error: e.message }); }
}
export async function DELETE(req: Request) { const id = new URL(req.url).searchParams.get("id"); await sql`DELETE FROM exams WHERE id=${id}`; return Response.json({ ok: true }); }