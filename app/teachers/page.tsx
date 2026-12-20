"use client";
import { useEffect, useState } from "react";

export default function Teachers() {
  const [list, setList] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [filterSubject, setFilterSubject] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [sortBy, setSortBy] = useState("name");
  const [viewTeacher, setViewTeacher] = useState<any>(null);

  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [cnic, setCnic] = useState("");
  const [qualification, setQualification] = useState("");
  const [experience, setExperience] = useState("");
  const [salary, setSalary] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("Male");
  const [address, setAddress] = useState("");
  const [classes, setClasses] = useState("");
  const [status, setStatus] = useState("Active");
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const load = async () => { try { setList(await (await fetch("/api/teachers")).json()); } catch {} };
  useEffect(() => { setJoiningDate(new Date().toISOString().split("T")[0]); load(); }, []);

  const resetForm = () => {
    setName(""); setSubject(""); setPhone(""); setEmail(""); setCnic(""); setQualification(""); setExperience(""); setSalary(""); setDob(""); setGender("Male"); setAddress(""); setClasses(""); setStatus("Active"); setEditId(null);
  };

  const save = async () => {
    if (!name.trim()) return alert("Please enter teacher name!");
    if (!subject.trim()) return alert("Please enter subject!");
    if (loading) return; setLoading(true);
    const data = { name: name.trim(), subject: subject.trim(), phone, email, cnic, qualification, experience, salary: parseInt(salary || "0"), joining_date: joiningDate, dob, gender, address, classes, status };
    if (editId) {
      await fetch("/api/teachers", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editId, ...data }) });
      alert("Teacher Updated Successfully!");
    } else {
      await fetch("/api/teachers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      alert("Teacher Added Successfully!");
    }
    resetForm(); await load(); setLoading(false);
  };

  const startEdit = (t: any) => {
    setEditId(t.id); setName(t.name); setSubject(t.subject); setPhone(t.phone || ""); setEmail(t.email || ""); setCnic(t.cnic || ""); setQualification(t.qualification || ""); setExperience(t.experience || ""); setSalary(String(t.salary || "")); setJoiningDate(t.joining_date || ""); setDob(t.dob || ""); setGender(t.gender || "Male"); setAddress(t.address || ""); setClasses(t.classes || ""); setStatus(t.status || "Active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const del = async (id: number, n: string) => {
    if (!confirm(`Delete ${n}?`)) return;
    await fetch(`/api/teachers?id=${id}`, { method: "DELETE" }); await load();
  };

  const changeStatus = async (t: any) => {
    const ns = t.status === "Active" ? "Left" : "Active";
    if (!confirm(`Change ${t.name} status to ${ns}?`)) return;
    await fetch("/api/teachers", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: t.id, ...t, status: ns }) });
    await load();
  };

  const exportCSV = () => {
    const header = "Name,Subject,Phone,Email,CNIC,Qualification,Experience,Salary,JoiningDate,DOB,Gender,Address,Classes,Status\n";
    const rows = filtered.map((t: any) => `"${t.name}","${t.subject}","${t.phone || ""}","${t.email || ""}","${t.cnic || ""}","${t.qualification || ""}","${t.experience || ""}","${t.salary || 0}","${t.joining_date || ""}","${t.dob || ""}","${t.gender || ""}","${t.address || ""}","${t.classes || ""}","${t.status || ""}"`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "teachers.csv"; a.click();
  };

  const printID = (t: any) => {
    const w = window.open("", "_blank"); if (!w) return;
    w.document.write(`<html><head><title>ID Card - ${t.name}</title></head><body style="font-family:sans-serif;text-align:center;padding:20px"><div style="border:3px solid #ec4899;border-radius:15px;padding:20px;max-width:320px;margin:0 auto"><h2>Smart School Pro</h2><div style="width:80px;height:80px;border-radius:50%;background:#ec4899;color:white;display:flex;align-items:center;justify-content:center;font-size:32px;margin:0 auto">${t.name.charAt(0)}</div><h2>${t.name}</h2><p>Teacher • ${t.subject}</p><p>Classes: ${t.classes || "-"}</p><p>Phone: ${t.phone || "-"}</p><p>CNIC: ${t.cnic || "-"}</p><p style="font-size:12px;color:#888">Teacher ID Card</p></div><script>window.print()</script></body></html>`);
    w.document.close();
  };

  const subjects = [...new Set(list.map((x: any) => x.subject).filter(Boolean))];
  const active = list.filter((x: any) => (x.status || "Active") === "Active").length;
  const totalSalary = list.filter((x: any) => (x.status || "Active") === "Active").reduce((a: any, b: any) => a + (b.salary || 0), 0);

  let filtered = list.filter((t: any) => {
    const ms = t.name.toLowerCase().includes(search.toLowerCase()) || (t.subject || "").toLowerCase().includes(search.toLowerCase()) || (t.phone || "").includes(search) || (t.cnic || "").includes(search);
    const mf = filterSubject === "All" || t.subject === filterSubject;
    const mst = filterStatus === "All" || (t.status || "Active") === filterStatus;
    return ms && mf && mst;
  });
  if (sortBy === "name") filtered = [...filtered].sort((a: any, b: any) => a.name.localeCompare(b.name));
  if (sortBy === "salary") filtered = [...filtered].sort((a: any, b: any) => (b.salary || 0) - (a.salary || 0));
  if (sortBy === "new") filtered = [...filtered].sort((a: any, b: any) => b.id - a.id);

  const inputStyle: any = { padding: 12, borderRadius: 10, border: "1px solid #e5e7eb", width: "100%", fontSize: 14, boxSizing: "border-box", background: "white" };

  return (
    <div style={{ padding: 16, maxWidth: 980, margin: "0 auto", fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh", boxSizing: "border-box" }}>
      <div style={{ background: "linear-gradient(135deg, #ec4899, #f59e0b)", color: "white", padding: "26px 18px", borderRadius: 20, textAlign: "center" }}>
        <div style={{ fontSize: 44, lineHeight: 1 }}>👨‍🏫</div>
        <h1 style={{ margin: "6px 0 4px 0", fontSize: 28, lineHeight: 1.2 }}>Teacher Management System</h1>
        <p style={{ margin: 0, opacity: 0.9, fontSize: 14 }}>Manage teacher records, salary and profiles</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginTop: 14 }}>
        {[
          { v: String(list.length), l: "Total Teachers", c: "#ec4899", i: "👨‍🏫" },
          { v: String(active), l: "Active Teachers", c: "#22c55e", i: "✅" },
          { v: String(subjects.length), l: "Subjects", c: "#6366f1", i: "📚" },
          { v: `Rs. ${totalSalary}`, l: "Monthly Salary", c: "#f59e0b", i: "💰" },
        ].map((x: any, i: number) => (
          <div key={i} style={{ background: "white", padding: 14, borderRadius: 14, textAlign: "center", borderTop: `4px solid ${x.c}`, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: 104, boxSizing: "border-box", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
            <div style={{ fontSize: 22, lineHeight: 1 }}>{x.i}</div>
            <div style={{ fontSize: 18, fontWeight: "800", color: x.c, marginTop: 5 }}>{x.v}</div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 3 }}>{x.l}</div>
          </div>
        ))}
      </div>

      <div style={{ background: "white", padding: 20, borderRadius: 16, marginTop: 14, boxShadow: "0 4px 16px rgba(0,0,0,0.05)" }}>
        <h3 style={{ margin: "0 0 12px 0", fontSize: 17 }}>{editId ? "Edit Teacher" : "Add New Teacher"}</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <input placeholder="Teacher Name *" value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} />
          <input placeholder="Subject - e.g. Maths" value={subject} onChange={(e) => setSubject(e.target.value)} style={inputStyle} />
          <input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} />
          <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
          <input placeholder="CNIC - e.g. 35202-1234567-1" value={cnic} onChange={(e) => setCnic(e.target.value)} style={inputStyle} />
          <input placeholder="Qualification - e.g. M.Sc, B.Ed" value={qualification} onChange={(e) => setQualification(e.target.value)} style={inputStyle} />
          <input placeholder="Experience - e.g. 5 Years" value={experience} onChange={(e) => setExperience(e.target.value)} style={inputStyle} />
          <input placeholder="Monthly Salary - e.g. 35000" type="number" value={salary} onChange={(e) => setSalary(e.target.value)} style={inputStyle} />
          <input placeholder="Classes - e.g. 9th, 10th" value={classes} onChange={(e) => setClasses(e.target.value)} style={inputStyle} />
          <select value={gender} onChange={(e) => setGender(e.target.value)} style={inputStyle}><option>Male</option><option>Female</option></select>
          <div><label style={{ fontSize: 12, color: "#64748b" }}>Joining Date</label><input type="date" value={joiningDate} onChange={(e) => setJoiningDate(e.target.value)} style={inputStyle} /></div>
          <div><label style={{ fontSize: 12, color: "#64748b" }}>Date of Birth</label><input type="date" value={dob} onChange={(e) => setDob(e.target.value)} style={inputStyle} /></div>
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={inputStyle}><option>Active</option><option>Left</option></select>
          <input placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} style={inputStyle} />
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button onClick={save} disabled={loading} style={{ background: editId ? "#f59e0b" : "#ec4899", color: "white", padding: "14px 18px", border: "none", borderRadius: 12, fontWeight: "bold", width: "100%", cursor: "pointer", fontSize: 15, flex: 1 }}>{loading ? "Saving..." : editId ? "Update Teacher" : "Add Teacher"}</button>
          {editId && <button onClick={resetForm} style={{ background: "#e5e7eb", border: "none", padding: "0 20px", borderRadius: 12, fontWeight: "bold", cursor: "pointer" }}>Cancel</button>}
        </div>
      </div>

      <div style={{ background: "white", padding: 16, borderRadius: 16, marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input placeholder="Search Name / Subject / Phone / CNIC..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, flex: 1, minWidth: 180 }} />
        <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)} style={{ ...inputStyle, width: 140 }}><option value="All">All Subjects</option>{subjects.map((s: any) => <option key={s} value={s}>{s}</option>)}</select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ ...inputStyle, width: 120 }}><option value="All">All Status</option><option>Active</option><option>Left</option></select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ ...inputStyle, width: 140 }}><option value="name">Sort: Name</option><option value="salary">Sort: Salary</option><option value="new">Sort: Newest</option></select>
        <button onClick={exportCSV} style={{ background: "#6366f1", color: "white", border: "none", padding: "12px 16px", borderRadius: 10, fontWeight: "bold", cursor: "pointer" }}>Export CSV</button>
      </div>

      <div style={{ background: "white", padding: 18, borderRadius: 16, marginTop: 14 }}>
        <h3 style={{ margin: 0, fontSize: 16 }}>All Teachers ({filtered.length})</h3>
        {filtered.length === 0 && <p style={{ textAlign: "center", color: "#94a3b8", padding: 20 }}>No teachers found.</p>}
        {filtered.map((t: any) => (
          <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #f1f5f9", gap: 8 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center", flex: 1 }}>
              <div style={{ width: 48, height: 48, minWidth: 48, borderRadius: "50%", background: "#ec4899", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 18 }}>{t.name.charAt(0).toUpperCase()}</div>
              <div>
                <b style={{ fontSize: 15 }}>{t.name} <span style={{ fontSize: 11, background: (t.status || "Active") === "Active" ? "#dcfce7" : "#fee2e2", padding: "2px 8px", borderRadius: 10 }}>{t.status || "Active"}</span></b>
                <div style={{ fontSize: 12, color: "#64748b" }}>{t.subject} • Classes: {t.classes || "-"} • {t.qualification || "-"}</div>
                <div style={{ fontSize: 11, color: "#94a3b8" }}>💰 Rs. {t.salary || 0}/month • 📞 {t.phone || "-"} • Exp: {t.experience || "-"}</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 5, flexWrap: "wrap", justifyContent: "flex-end" }}>
              <button onClick={() => setViewTeacher(t)} style={{ background: "#dbeafe", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>View</button>
              <button onClick={() => startEdit(t)} style={{ background: "#fef9c3", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>Edit</button>
              <button onClick={() => printID(t)} style={{ background: "#dcfce7", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: "bold" }}>ID Card</button>
              <button onClick={() => changeStatus(t)} style={{ background: "#f3e8ff", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12 }}>{t.status === "Active" ? "Mark Left" : "Mark Active"}</button>
              <button onClick={() => del(t.id, t.name)} style={{ background: "#fee2e2", border: "none", padding: "7px 10px", borderRadius: 8, cursor: "pointer", fontSize: 12 }}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      {viewTeacher && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 100 }}>
          <div style={{ background: "white", padding: 22, borderRadius: 18, width: "100%", maxWidth: 500, maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ width: 70, height: 70, borderRadius: "50%", background: "#ec4899", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: "bold", margin: "0 auto" }}>{viewTeacher.name.charAt(0).toUpperCase()}</div>
              <h2 style={{ margin: "10px 0 4px 0" }}>{viewTeacher.name}</h2>
              <p style={{ margin: 0, color: "#64748b" }}>{viewTeacher.subject} Teacher • {viewTeacher.status || "Active"}</p>
            </div>
            <div style={{ background: "#f8fafc", padding: 14, borderRadius: 12, marginTop: 14, fontSize: 14, lineHeight: 1.9 }}>
              <div><b>Qualification:</b> {viewTeacher.qualification || "-"}</div>
              <div><b>Experience:</b> {viewTeacher.experience || "-"}</div>
              <div><b>Monthly Salary:</b> Rs. {viewTeacher.salary || 0}</div>
              <div><b>Classes:</b> {viewTeacher.classes || "-"}</div>
              <div><b>Phone:</b> {viewTeacher.phone || "-"}</div>
              <div><b>Email:</b> {viewTeacher.email || "-"}</div>
              <div><b>CNIC:</b> {viewTeacher.cnic || "-"}</div>
              <div><b>Gender:</b> {viewTeacher.gender || "-"}</div>
              <div><b>DOB:</b> {viewTeacher.dob || "-"}</div>
              <div><b>Joining Date:</b> {viewTeacher.joining_date || "-"}</div>
              <div><b>Address:</b> {viewTeacher.address || "-"}</div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <button onClick={() => { const t = viewTeacher; setViewTeacher(null); startEdit(t); }} style={{ background: "#f59e0b", color: "white", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer", flex: 1 }}>Edit</button>
              <button onClick={() => printID(viewTeacher)} style={{ background: "#22c55e", color: "white", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer", flex: 1 }}>Print ID</button>
              <button onClick={() => setViewTeacher(null)} style={{ background: "#e5e7eb", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold", cursor: "pointer", flex: 1 }}>Close</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 16 }}>
        <a href="/dashboard" style={{ background: "white", padding: "10px 18px", borderRadius: 20, textDecoration: "none", fontWeight: "bold", color: "#334155", fontSize: 13 }}>Dashboard</a>
        <a href="/home" style={{ background: "white", padding: "10px 18px", borderRadius: 20, textDecoration: "none", fontWeight: "bold", color: "#334155", fontSize: 13 }}>Home</a>
      </div>
    </div>
  );
}