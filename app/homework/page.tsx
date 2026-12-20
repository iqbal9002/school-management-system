"use client";
import { useEffect, useState } from "react";
export default function Homework() {
  const [list, setList] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [cls, setCls] = useState(""); const [section, setSection] = useState("All");
  const [subject, setSubject] = useState(""); const [task, setTask] = useState("");
  const [date, setDate] = useState(""); const [due, setDue] = useState("");
  const [search, setSearch] = useState("");
  const load = async () => { try { setList(await (await fetch("/api/homework")).json()); } catch {} try { setStudents(await (await fetch("/api/students")).json()); } catch {} };
  useEffect(() => { const d = new Date().toISOString().split("T")[0]; setDate(d); setDue(d); load(); }, []);
  const save = async () => {
    if (!cls || !subject.trim() || !task.trim()) return alert("Please fill class, subject and task!");
    // Bulk - One homework for whole class
    const res = await fetch("/api/homework", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ class: cls, section, subject, task, date, due_date: due, status: "Pending" }) });
    const t = await res.text(); const j = t ? JSON.parse(t) : { ok: false };
    if (!j.ok) return alert("Error: " + (j.error || "Run SQL first!"));
    alert("Homework Added for Full Class!"); setSubject(""); setTask(""); await load();
  };
  const del = async (id: number) => { if (!confirm("Delete?")) return; await fetch(`/api/homework?id=${id}`, { method: "DELETE" }); await load(); };
  const markDone = async (h: any) => { await fetch("/api/homework", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: h.id, ...h, status: h.status === "Done" ? "Pending" : "Done" }) }); await load(); };
  const sendWhatsApp = (h: any) => {
    const msg = `Homework - Class ${h.class} - ${h.subject}: ${h.task} - Due: ${h.due_date} - Smart School Pro`;
    navigator.clipboard.writeText(msg); alert("Homework copied. Paste in WhatsApp group!");
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
  };
  const inputStyle: any = { padding: 12, borderRadius: 10, border: "1px solid #e5e7eb", width: "100%", fontSize: 14, background: "white" };
  const filtered = list.filter((x: any) => (x.subject || "").toLowerCase().includes(search.toLowerCase()) || (x.class || "").includes(search));
  return (
    <div style={{ padding: 16, maxWidth: 1000, margin: "0 auto", fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh" }}>
      <div style={{ background: "linear-gradient(135deg, #f59e0b, #ef4444)", color: "white", padding: 24, borderRadius: 20, textAlign: "center" }}><div style={{ fontSize: 42 }}>📚</div><h1 style={{ margin: "6px 0" }}>Homework Diary</h1><p style={{ margin: 0 }}>Total: {list.length} | Pending: {list.filter((x: any) => x.status === "Pending").length} | Done: {list.filter((x: any) => x.status === "Done").length}</p></div>
      <div style={{ background: "white", padding: 20, borderRadius: 16, marginTop: 14 }}>
        <h3 style={{ margin: "0 0 12px 0" }}>Add Homework - Full Class in One Click</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <select value={cls} onChange={(e) => setCls(e.target.value)} style={inputStyle}><option value="">Select Class</option>{["Play Group", "Nursery", "KG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"].map((c: any) => <option key={c} value={c}>Class {c}</option>)}</select>
          <select value={section} onChange={(e) => setSection(e.target.value)} style={inputStyle}><option value="All">All Sections</option><option>A</option><option>B</option><option>C</option><option>D</option></select>
          <input placeholder="Subject *" value={subject} onChange={(e) => setSubject(e.target.value)} style={inputStyle} />
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inputStyle} />
          <input placeholder="Task * - e.g. Page 45 Q1-5" value={task} onChange={(e) => setTask(e.target.value)} style={inputStyle} />
          <input type="date" value={due} onChange={(e) => setDue(e.target.value)} style={inputStyle} />
        </div>
        <button onClick={save} style={{ background: "#f59e0b", color: "white", padding: 14, border: "none", borderRadius: 12, fontWeight: "bold", width: "100%", marginTop: 12, cursor: "pointer" }}>Add Homework for Class {cls || ""}</button>
      </div>
      <input placeholder="Search Subject / Class..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, marginTop: 14 }} />
      <div style={{ background: "white", padding: 18, borderRadius: 16, marginTop: 12 }}>
        {filtered.map((h: any) => (
          <div key={h.id} style={{ display: "flex", justifyContent: "space-between", padding: "11px 0", borderBottom: "1px solid #f1f5f9", gap: 8, flexWrap: "wrap" }}>
            <div><b>{h.subject} - Class {h.class} {h.section !== "All" ? `- ${h.section}` : ""}</b><div style={{ fontSize: 12, color: "#64748b" }}>{h.task} • Due: {h.due_date} • {h.status}</div></div>
            <div style={{ display: "flex", gap: 5 }}>
              <button onClick={() => markDone(h)} style={{ background: h.status === "Done" ? "#dcfce7" : "#fef9c3", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 12 }}>{h.status === "Done" ? "Done" : "Mark Done"}</button>
              <button onClick={() => sendWhatsApp(h)} style={{ background: "#dcfce7", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 12 }}>WhatsApp</button>
              <button onClick={() => del(h.id)} style={{ background: "#fee2e2", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer" }}>Delete</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p style={{ textAlign: "center", color: "#94a3b8" }}>No homework found.</p>}
      </div>
    </div>
  );
}