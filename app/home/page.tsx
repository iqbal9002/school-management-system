"use client";
export default function Home() {
  const menus = [
    { n: "Principal Dashboard", d: "Live Stats & Reports", l: "/dashboard", i: "🏫", bg: "linear-gradient(135deg, #6366f1, #a855f7)" },
    { n: "Students", d: "Manage Students", l: "/students", i: "🎓", bg: "linear-gradient(135deg, #22c55e, #2dd4bf)" },
    { n: "Teachers", d: "Manage Teachers", l: "/teachers", i: "👨‍🏫", bg: "linear-gradient(135deg, #f472b6, #facc15)" },
    { n: "Attendance", d: "Daily Attendance", l: "/attendance", i: "✅", bg: "linear-gradient(135deg, #06b6d4, #6366f1)" },
    { n: "Fees", d: "Fee Collection & Due", l: "/fees", i: "💰", bg: "linear-gradient(135deg, #f59e0b, #ef4444)" },
    { n: "Exams", d: "Bulk Results & Report Card", l: "/exams", i: "📝", bg: "linear-gradient(135deg, #8b5cf6, #ec4899)" },
    { n: "Homework", d: "Class Homework", l: "/homework", i: "📚", bg: "linear-gradient(135deg, #f97316, #eab308)" },
    { n: "Library", d: "Books Issue / Return", l: "/library", i: "📖", bg: "linear-gradient(135deg, #0ea5e9, #22c55e)" },
    { n: "Transport", d: "Buses & Routes", l: "/transport", i: "🚌", bg: "linear-gradient(135deg, #f59e0b, #f97316)" },
    { n: "Canteen", d: "Items & Stock", l: "/canteen", i: "🍔", bg: "linear-gradient(135deg, #ec4899, #f97316)" },
    { n: "Hostel", d: "Rooms & Beds", l: "/hostel", i: "🏠", bg: "linear-gradient(135deg, #14b8a6, #6366f1)" },
    { n: "Tuition", d: "Tuition Students", l: "/tuition", i: "🎓", bg: "linear-gradient(135deg, #22c55e, #0ea5e9)" },
    { n: "Inventory", d: "School Items", l: "/inventory", i: "📦", bg: "linear-gradient(135deg, #64748b, #334155)" },
    { n: "Parent Portal", d: "For Parents", l: "/parent", i: "👨‍👩‍👧", bg: "linear-gradient(135deg, #a855f7, #ec4899)" },
    { n: "Settings", d: "School Settings", l: "/settings", i: "⚙️", bg: "linear-gradient(135deg, #334155, #64748b)" },
    { n: "Dashboard", d: "All Reports", l: "/dashboard", i: "📊", bg: "linear-gradient(135deg, #6366f1, #06b6d4)" },
  ];

  return (
    <div style={{ padding: 16, maxWidth: 1100, margin: "0 auto", fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh", boxSizing: "border-box" }}>
      <div style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", padding: "36px 20px", borderRadius: 20, textAlign: "center", color: "white" }}>
        <div style={{ fontSize: 56, lineHeight: 1 }}>🏫</div>
        <h1 style={{ margin: "12px 0 8px 0", fontSize: 36, fontWeight: "800" }}>Smart School Pro</h1>
        <p style={{ margin: "0 0 16px 0", fontSize: 15, opacity: 0.9 }}>Complete School Management System - Premium Version</p>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
          {["15 Modules", "Live Database", "100% English", "Neon + Next.js"].map((b: any) => (
            <span key={b} style={{ background: "rgba(255,255,255,0.2)", padding: "6px 14px", borderRadius: 20, fontSize: 13, fontWeight: "bold" }}>✅ {b}</span>
          ))}
        </div>
        <div style={{ marginTop: 18 }}>
          <a href="/dashboard" style={{ background: "white", color: "#6366f1", padding: "10px 22px", borderRadius: 25, textDecoration: "none", fontWeight: "bold", fontSize: 14 }}>Go to Dashboard →</a>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginTop: 16 }}>
        {menus.map((m: any) => (
          <a key={m.n + m.l} href={m.l} style={{ background: m.bg, padding: "28px 12px", borderRadius: 16, textDecoration: "none", textAlign: "center", color: "white", display: "block" }}>
            <div style={{ fontSize: 38, lineHeight: 1 }}>{m.i}</div>
            <b style={{ fontSize: 15, display: "block", marginTop: 12 }}>{m.n}</b>
            <div style={{ fontSize: 12, opacity: 0.9, marginTop: 2 }}>{m.d}</div>
            <div style={{ display: "inline-block", background: "rgba(255,255,255,0.25)", padding: "4px 14px", borderRadius: 20, fontSize: 12, marginTop: 10 }}>Open →</div>
          </a>
        ))}
      </div>

      <p style={{ textAlign: "center", color: "#94a3b8", fontSize: 12, marginTop: 18 }}>Smart School Pro - Premium Version - All Modules Ready</p>
    </div>
  );
}