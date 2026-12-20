"use client";
import { useEffect, useState } from "react";
export default function Dashboard() {
  const [students, setStudents] = useState<any[]>([]);
  const [fees, setFees] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const load = async () => {
    try { setStudents(await (await fetch("/api/students")).json()); } catch {}
    try { setFees(await (await fetch("/api/fees")).json()); } catch {}
    try { setAttendance(await (await fetch("/api/attendance")).json()); } catch {}
    try { setExams(await (await fetch("/api/exams")).json()); } catch {}
  };
  useEffect(() => { load(); }, []);
  const totalDue = fees.reduce((a: any, b: any) => a + (b.due_amount || 0), 0);
  const totalPaid = fees.reduce((a: any, b: any) => a + (b.paid_amount || 0), 0);
  const presentToday = attendance.filter((x: any) => x.status === "Present").length;
  const avg = exams.length > 0 ? Math.round(exams.reduce((a: any, b: any) => a + (b.percentage || 0), 0) / exams.length) : 0;
  const cards = [
    { t: "Total Students", v: String(students.length), c: "#6366f1", i: "👨‍🎓" },
    { t: "Total Fees Paid", v: `Rs. ${totalPaid}`, c: "#22c55e", i: "💰" },
    { t: "Total Due Fees", v: `Rs. ${totalDue}`, c: "#ef4444", i: "⚠️" },
    { t: "Present Today", v: String(presentToday), c: "#f59e0b", i: "✅" },
    { t: "Exam Average", v: `${avg}%`, c: "#8b5cf6", i: "📊" },
    { t: "Total Results", v: String(exams.length), c: "#0ea5e9", i: "📝" },
  ];
  const menus = [
    { n: "Students", l: "/students", i: "👨‍🎓", c: "#6366f1" },
    { n: "Attendance", l: "/attendance", i: "✅", c: "#22c55e" },
    { n: "Fees", l: "/fees", i: "💰", c: "#f59e0b" },
    { n: "Exams", l: "/exams", i: "📝", c: "#8b5cf6" },
    { n: "Homework", l: "/homework", i: "📚", c: "#ef4444" },
    { n: "Library", l: "/library", i: "📖", c: "#0ea5e9" },
    { n: "Transport", l: "/transport", i: "🚌", c: "#f97316" },
    { n: "Canteen", l: "/canteen", i: "🍔", c: "#ec4899" },
    { n: "Hostel", l: "/hostel", i: "🏠", c: "#14b8a6" },
    { n: "Tuition", l: "/tuition", i: "🎓", c: "#22c55e" },
    { n: "Inventory", l: "/inventory", i: "📦", c: "#64748b" },
    { n: "Parent Portal", l: "/parent", i: "👨‍👩‍👧", c: "#a855f7" },
  ];
  return (
    <div style={{ padding: 16, maxWidth: 1000, margin: "0 auto", fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh" }}>
      <div style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "white", padding: 24, borderRadius: 20, textAlign: "center" }}>
        <div style={{ fontSize: 42 }}>🏫</div>
        <h1 style={{ margin: "6px 0" }}>Smart School Pro</h1>
        <p style={{ margin: 0 }}>Dashboard - All Systems in One Place</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 14 }}>
        {cards.map((x: any, i: number) => (
          <div key={i} style={{ background: "white", padding: 14, borderRadius: 14, textAlign: "center", borderTop: `4px solid ${x.c}` }}>
            <div style={{ fontSize: 22 }}>{x.i}</div>
            <div style={{ fontSize: 15, fontWeight: "800", color: x.c, marginTop: 4, wordBreak: "break-word" }}>{x.v}</div>
            <div style={{ fontSize: 11, color: "#64748b" }}>{x.t}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 14 }}>
        {menus.map((m: any) => (
          <a key={m.l} href={m.l} style={{ background: "white", padding: 16, borderRadius: 16, textDecoration: "none", textAlign: "center", color: "#1e293b", display: "block", border: `2px solid ${m.c}20` }}>
            <div style={{ fontSize: 30 }}>{m.i}</div>
            <b style={{ fontSize: 13 }}>{m.n}</b>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>Open →</div>
          </a>
        ))}
      </div>
      <div style={{ textAlign: "center", marginTop: 16, fontSize: 12, color: "#94a3b8" }}>Smart School Pro - All Modules Ready</div>
    </div>
  );
}