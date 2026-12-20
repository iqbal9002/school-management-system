"use client";
import { useEffect, useState } from "react";
export default function Tuition() {
  const [list, setList] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [studentName, setStudentName] = useState("");
  const [subject, setSubject] = useState("");
  const [teacher, setTeacher] = useState("");
  const [fee, setFee] = useState("");
  const [editId, setEditId] = useState<number | null>(null);

  const load = async () => { try { setList(await (await fetch("/api/tuition")).json()); } catch {} try { setStudents(await (await fetch("/api/students")).json()); } catch {} };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!studentName.trim() || !subject.trim()) return alert("Please select student and subject!");
    const data = { student_name: studentName.trim(), subject: subject.trim(), teacher: teacher.trim(), fee: parseInt(fee || "0"), status: "Active" };
    if (editId) await fetch("/api/tuition", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editId, ...data }) });
    else await fetch("/api/tuition", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    setStudentName(""); setSubject(""); setTeacher(""); setFee(""); setEditId(null); await load();
    alert("Tuition Saved!");
  };

  const del = async (id: number) => { if (!confirm("Delete?")) return; await fetch(`/api/tuition?id=${id}`, { method: "DELETE" }); await load(); };
  const inputStyle: any = { padding: 12, borderRadius: 10, border: "1px solid #e5e7eb", width: "100%", fontSize: 14, background: "white" };
  const filtered = list.filter((x: any) => (x.student_name || "").toLowerCase().includes(search.toLowerCase()) || (x.subject || "").toLowerCase().includes(search.toLowerCase()));
  const totalFee = list.reduce((a: any, b: any) => a + (b.fee || 0), 0);

  return (
    <div style={{ padding: 16, maxWidth: 1000, margin: "0 auto", fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh" }}>
      <div style={{ background: "linear-gradient(135deg, #22c55e, #0ea5e9)", color: "white", padding: 24, borderRadius: 20, textAlign: "center" }}>
        <div style={{ fontSize: 42 }}>🎓</div>
        <h1 style={{ margin: "6px 0" }}>Tuition System</h1>
        <p style={{ margin: 0 }}>Total Students in Tuition: {list.length} | Total Monthly Tuition Fee: Rs. {totalFee}</p>
      </div>

      <div style={{ background: "white", padding: 20, borderRadius: 16, marginTop: 14 }}>
        <h3 style={{ margin: "0 0 12px 0" }}>{editId ? "Edit Tuition" : "Add New Tuition"}</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <select value={studentName} onChange={(e) => setStudentName(e.target.value)} style={inputStyle}><option value="">Select Student *</option>{students.map((s: any) => <option key={s.id} value={s.name}>{s.name} - Class {s.class}</option>)}</select>
          <input placeholder="Subject * - e.g. English" value={subject} onChange={(e) => setSubject(e.target.value)} style={inputStyle} />
          <input placeholder="Teacher Name - e.g. Sir Ahmed" value={teacher} onChange={(e) => setTeacher(e.target.value)} style={inputStyle} />
          <input placeholder="Monthly Fee - e.g. 2000" type="number" value={fee} onChange={(e) => setFee(e.target.value)} style={inputStyle} />
        </div>
        <button onClick={save} style={{ background: "#22c55e", color: "white", padding: 13, border: "none", borderRadius: 12, fontWeight: "bold", width: "100%", marginTop: 12, cursor: "pointer" }}>{editId ? "Update Tuition" : "Add Tuition"}</button>
      </div>

      <input placeholder="Search Student / Subject..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, marginTop: 14 }} />

      <div style={{ background: "white", padding: 18, borderRadius: 16, marginTop: 12 }}>
        {filtered.map((t: any) => (
          <div key={t.id} style={{ display: "flex", justifyContent: "space-between", padding: "11px 0", borderBottom: "1px solid #f1f5f9", gap: 8, flexWrap: "wrap" }}>
            <div><b>{t.student_name} - {t.subject}</b><div style={{ fontSize: 12, color: "#64748b" }}>Teacher: {t.teacher} • Fee: Rs. {t.fee} / month • {t.status}</div></div>
            <div style={{ display: "flex", gap: 5 }}>
              <button onClick={() => { setEditId(t.id); setStudentName(t.student_name); setSubject(t.subject); setTeacher(t.teacher || ""); setFee(String(t.fee || "")); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ background: "#fef9c3", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 12 }}>Edit</button>
              <button onClick={() => del(t.id)} style={{ background: "#fee2e2", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer" }}>Delete</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p style={{ textAlign: "center", color: "#94a3b8" }}>No tuition records found.</p>}
      </div>
    </div>
  );
}