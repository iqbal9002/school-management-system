import { neon } from '@neondatabase/serverless';

export async function GET() {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const result = await sql`SELECT NOW() as time`;
    return Response.json({ success: true, message: "Database Connected! 🔥", time: result[0].time });
  } catch (e: any) {
    return Response.json({ success: false, message: "Connection Failed!", error: e.message });
  }
}